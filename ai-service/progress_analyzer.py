import os
from typing import Optional

import httpx
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()

BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:5000")
LLM_API_KEY = os.getenv("LLM_API_KEY", "")
LLM_API_URL = os.getenv("LLM_API_URL", "https://api.openai.com/v1/chat/completions")
LLM_MODEL = os.getenv("LLM_MODEL", "gpt-4o-mini")


class StudentAnalysisRequest(BaseModel):
    student_id: str
    batch_id: str


class StudentProgressResponse(BaseModel):
    student_id: str
    progress_score: float
    attendance_score: float
    task_score: float
    notes_score: float
    risk_level: str
    insights: list[str]
    recommendations: list[str]


def calculate_progress(
    attendance_days: int,
    tasks_submitted: int,
    tasks_approved: int,
    notes_count: int,
) -> dict:
    attendance_score = min((attendance_days / 27) * 40, 40)
    task_score = (tasks_approved / 3) * 40 if tasks_approved <= 3 else 40
    notes_score = min((notes_count / 20) * 20, 20)
    total = round(attendance_score + task_score + notes_score, 1)

    if attendance_days < 15:
        risk_level = "high"
    elif attendance_days < 22:
        risk_level = "medium"
    else:
        risk_level = "low"

    insights = []
    if attendance_days >= 27:
        insights.append("Excellent attendance record - meets minimum requirement.")
    elif attendance_days >= 20:
        insights.append(
            f"Good attendance ({attendance_days}/27 days). "
            f"Needs {27 - attendance_days} more days."
        )
    else:
        insights.append(
            f"Attendance concern: Only {attendance_days}/27 days logged. "
            f"Risk of not meeting minimum requirement."
        )

    if tasks_approved == 3:
        insights.append("All mandatory tasks completed and approved.")
    else:
        pending = 3 - tasks_submitted
        if pending > 0:
            insights.append(f"{pending} task(s) still pending submission.")

    if notes_count >= 20:
        insights.append("Active daily note-taking shows strong engagement.")
    elif notes_count >= 10:
        insights.append("Moderate note-taking activity. More regular notes recommended.")
    else:
        insights.append("Low note-taking activity. Daily documentation is important.")

    recommendations = []
    if risk_level == "high":
        recommendations.append(
            "URGENT: Student needs immediate counseling about attendance requirements."
        )
    if tasks_submitted < 3:
        recommendations.append("Follow up on pending task submissions before deadline.")
    if notes_count < 10:
        recommendations.append("Encourage daily learning documentation for better engagement.")

    return {
        "progress_score": total,
        "attendance_score": round(attendance_score, 1),
        "task_score": round(task_score, 1),
        "notes_score": round(notes_score, 1),
        "risk_level": risk_level,
        "insights": insights,
        "recommendations": recommendations,
    }


async def get_llm_insights(student_data: dict) -> Optional[str]:
    if not LLM_API_KEY:
        return None

    prompt = f"""Analyze this internship student's progress and provide brief actionable insights:

Student: {student_data.get('name', 'Unknown')}
Attendance: {student_data.get('attendance_days', 0)}/27 days
Tasks Submitted: {student_data.get('tasks_submitted', 0)}/3
Tasks Approved: {student_data.get('tasks_approved', 0)}/3
Daily Notes: {student_data.get('notes_count', 0)} entries
Progress Score: {student_data.get('progress_score', 0)}%

Provide 2-3 specific, actionable recommendations for improvement.
Keep the response concise and professional."""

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
                                "Internship Program. Provide professional, concise "
                                "analysis of student progress."
                            ),
                        },
                        {"role": "user", "content": prompt},
                    ],
                    "max_tokens": 300,
                    "temperature": 0.7,
                },
            )
            if response.status_code == 200:
                data = response.json()
                return data["choices"][0]["message"]["content"]
    except Exception:
        pass

    return None


@router.post("/student", response_model=StudentProgressResponse)
async def analyze_student(request: StudentAnalysisRequest):
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(
                f"{BACKEND_URL}/api/analytics/student/{request.student_id}",
                headers={"Content-Type": "application/json"},
            )

            if response.status_code != 200:
                progress = calculate_progress(0, 0, 0, 0)
                return StudentProgressResponse(
                    student_id=request.student_id, **progress
                )

            data = response.json().get("data", {})

            attendance_days = data.get("attendance", {}).get("total", 0)
            tasks_submitted = data.get("tasks", {}).get("totalSubmitted", 0)
            tasks_approved = data.get("tasks", {}).get("totalApproved", 0)
            notes_count = data.get("notes", {}).get("totalNotes", 0)

            progress = calculate_progress(
                attendance_days, tasks_submitted, tasks_approved, notes_count
            )

            llm_insight = await get_llm_insights(
                {
                    "name": data.get("student", {}).get("name", ""),
                    "attendance_days": attendance_days,
                    "tasks_submitted": tasks_submitted,
                    "tasks_approved": tasks_approved,
                    "notes_count": notes_count,
                    "progress_score": progress["progress_score"],
                }
            )
            if llm_insight:
                progress["insights"].append(f"AI Analysis: {llm_insight}")

            return StudentProgressResponse(
                student_id=request.student_id, **progress
            )

    except httpx.RequestError:
        progress = calculate_progress(0, 0, 0, 0)
        progress["insights"].append("Unable to fetch student data from backend.")
        return StudentProgressResponse(student_id=request.student_id, **progress)
