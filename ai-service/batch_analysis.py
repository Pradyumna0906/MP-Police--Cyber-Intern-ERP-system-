import os
from typing import Optional

import httpx
from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:5000")
LLM_API_KEY = os.getenv("LLM_API_KEY", "")
LLM_API_URL = os.getenv("LLM_API_URL", "https://api.openai.com/v1/chat/completions")
LLM_MODEL = os.getenv("LLM_MODEL", "gpt-4o-mini")


class BatchAnalysisRequest(BaseModel):
    batch_id: str


class BatchComparisonRequest(BaseModel):
    batch_ids: list[str]


class StudentSummary(BaseModel):
    student_id: str
    name: str
    progress_score: float
    risk_level: str
    attendance_days: int


class BatchAnalysisResponse(BaseModel):
    batch_id: str
    batch_name: str
    total_students: int
    batch_average: float
    top_performers: list[StudentSummary]
    at_risk_students: list[StudentSummary]
    insights: list[str]
    attendance_distribution: dict
    task_completion_rate: float


class BatchComparisonResponse(BaseModel):
    batches: list[dict]
    comparison_insights: list[str]


@router.post("/analyze", response_model=BatchAnalysisResponse)
async def analyze_batch(request: BatchAnalysisRequest):
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.get(
                f"{BACKEND_URL}/api/analytics/batch/{request.batch_id}",
                headers={"Content-Type": "application/json"},
            )

            if response.status_code != 200:
                return BatchAnalysisResponse(
                    batch_id=request.batch_id,
                    batch_name="Unknown",
                    total_students=0,
                    batch_average=0,
                    top_performers=[],
                    at_risk_students=[],
                    insights=["Unable to fetch batch data."],
                    attendance_distribution={},
                    task_completion_rate=0,
                )

            data = response.json().get("data", {})

            students = data.get("students", [])
            batch_info = data.get("batch", {})

            sorted_students = sorted(
                students, key=lambda s: s.get("progressScore", 0), reverse=True
            )

            top_performers = [
                StudentSummary(
                    student_id=str(s["student"]["_id"]),
                    name=s["student"]["name"],
                    progress_score=s["progressScore"],
                    risk_level=s["riskLevel"],
                    attendance_days=s["attendanceDays"],
                )
                for s in sorted_students[:5]
            ]

            at_risk = [
                StudentSummary(
                    student_id=str(s["student"]["_id"]),
                    name=s["student"]["name"],
                    progress_score=s["progressScore"],
                    risk_level=s["riskLevel"],
                    attendance_days=s["attendanceDays"],
                )
                for s in sorted_students
                if s["riskLevel"] in ("high", "medium")
            ]

            attendance_dist = {"excellent": 0, "good": 0, "average": 0, "poor": 0}
            for s in students:
                days = s.get("attendanceDays", 0)
                if days >= 25:
                    attendance_dist["excellent"] += 1
                elif days >= 20:
                    attendance_dist["good"] += 1
                elif days >= 15:
                    attendance_dist["average"] += 1
                else:
                    attendance_dist["poor"] += 1

            total_tasks_approved = sum(
                s.get("tasksApproved", 0) for s in students
            )
            total_expected = len(students) * 3
            task_completion_rate = (
                round((total_tasks_approved / total_expected) * 100, 1)
                if total_expected > 0
                else 0
            )

            batch_average = data.get("batchAverage", 0)

            insights = generate_batch_insights(
                students, batch_average, attendance_dist, task_completion_rate
            )

            llm_insight = await get_batch_llm_insights(
                batch_info.get("name", ""),
                len(students),
                batch_average,
                len(at_risk),
                task_completion_rate,
            )
            if llm_insight:
                insights.append(f"AI Recommendation: {llm_insight}")

            return BatchAnalysisResponse(
                batch_id=request.batch_id,
                batch_name=batch_info.get("name", "Unknown"),
                total_students=len(students),
                batch_average=batch_average,
                top_performers=top_performers,
                at_risk_students=at_risk,
                insights=insights,
                attendance_distribution=attendance_dist,
                task_completion_rate=task_completion_rate,
            )

    except httpx.RequestError:
        return BatchAnalysisResponse(
            batch_id=request.batch_id,
            batch_name="Unknown",
            total_students=0,
            batch_average=0,
            top_performers=[],
            at_risk_students=[],
            insights=["Backend service unavailable for analysis."],
            attendance_distribution={},
            task_completion_rate=0,
        )


@router.post("/compare", response_model=BatchComparisonResponse)
async def compare_batches(request: BatchComparisonRequest):
    batches = []
    for batch_id in request.batch_ids:
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(
                    f"{BACKEND_URL}/api/analytics/batch/{batch_id}",
                    headers={"Content-Type": "application/json"},
                )
                if response.status_code == 200:
                    data = response.json().get("data", {})
                    batches.append(
                        {
                            "batch_id": batch_id,
                            "name": data.get("batch", {}).get("name", "Unknown"),
                            "total_students": data.get("totalStudents", 0),
                            "average_score": data.get("batchAverage", 0),
                            "risk_count": len(data.get("riskStudents", [])),
                        }
                    )
        except httpx.RequestError:
            batches.append(
                {
                    "batch_id": batch_id,
                    "name": "Unknown",
                    "total_students": 0,
                    "average_score": 0,
                    "risk_count": 0,
                }
            )

    comparison_insights = []
    if len(batches) >= 2:
        sorted_batches = sorted(
            batches, key=lambda b: b["average_score"], reverse=True
        )
        best = sorted_batches[0]
        worst = sorted_batches[-1]

        comparison_insights.append(
            f"Best performing batch: {best['name']} "
            f"(avg score: {best['average_score']}%)"
        )
        if best["name"] != worst["name"]:
            comparison_insights.append(
                f"Lowest performing batch: {worst['name']} "
                f"(avg score: {worst['average_score']}%)"
            )
            diff = best["average_score"] - worst["average_score"]
            comparison_insights.append(
                f"Performance gap between batches: {diff:.1f}%"
            )

    return BatchComparisonResponse(
        batches=batches, comparison_insights=comparison_insights
    )


def generate_batch_insights(
    students: list,
    batch_average: float,
    attendance_dist: dict,
    task_completion_rate: float,
) -> list[str]:
    insights = []

    total = len(students)
    if total == 0:
        return ["No students in this batch."]

    insights.append(f"Batch average progress score: {batch_average}%")

    high_risk = attendance_dist.get("poor", 0)
    if high_risk > 0:
        insights.append(
            f"ALERT: {high_risk} student(s) with critically low attendance "
            f"({round(high_risk / total * 100)}% of batch)."
        )

    if task_completion_rate >= 80:
        insights.append(f"Strong task completion rate: {task_completion_rate}%")
    elif task_completion_rate >= 50:
        insights.append(
            f"Moderate task completion rate: {task_completion_rate}%. "
            f"Follow-up needed."
        )
    else:
        insights.append(
            f"Low task completion rate: {task_completion_rate}%. "
            f"Immediate intervention recommended."
        )

    if batch_average >= 75:
        insights.append("Overall batch performance is excellent.")
    elif batch_average >= 50:
        insights.append("Overall batch performance is satisfactory.")
    else:
        insights.append(
            "Overall batch performance needs improvement. "
            "Consider additional support measures."
        )

    return insights


async def get_batch_llm_insights(
    batch_name: str,
    total_students: int,
    batch_average: float,
    at_risk_count: int,
    task_completion: float,
) -> Optional[str]:
    if not LLM_API_KEY:
        return None

    prompt = f"""Analyze this internship batch performance and provide one key recommendation:

Batch: {batch_name}
Total Students: {total_students}
Average Progress Score: {batch_average}%
At-Risk Students: {at_risk_count}
Task Completion Rate: {task_completion}%

Provide one concise, actionable recommendation for the batch coordinator."""

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                LLM_API_URL,
                headers={
                    "Authorization": f"Bearer {LLM_API_KEY}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": LLM_MODEL,
                    "messages": [
                        {
                            "role": "system",
                            "content": (
                                "You are an AI assistant for the MP Police Cyber "
                                "Internship Program. Provide professional analysis."
                            ),
                        },
                        {"role": "user", "content": prompt},
                    ],
                    "max_tokens": 150,
                    "temperature": 0.7,
                },
            )
            if response.status_code == 200:
                data = response.json()
                return data["choices"][0]["message"]["content"]
    except Exception:
        pass

    return None
