"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { attendanceApi, taskApi, holidayApi, analyticsApi, certificateApi } from "@/lib/api";
import { CalendarDays, ClipboardList, BookOpen, Award, Calendar, AlertTriangle } from "lucide-react";
import Link from "next/link";
import type { Holiday } from "@/types";

export default function StudentDashboard() {
  const [attendance, setAttendance] = useState({ total: 0, required: 27 });
  const [tasks, setTasks] = useState({ submitted: 0, approved: 0, total: 3 });
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [progressScore, setProgressScore] = useState(0);
  const [certificate, setCertificate] = useState<{ certificateId?: string; isEligible?: boolean } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const now = new Date();
        const [attendanceRes, tasksRes, holidayRes] = await Promise.all([
          attendanceApi.getMyAttendance().catch(() => null),
          taskApi.getMyTasks().catch(() => null),
          holidayApi.getMonthlyHolidays({
            month: String(now.getMonth() + 1),
            year: String(now.getFullYear()),
          }).catch(() => null),
        ]);

        if (attendanceRes?.data?.data) {
          const records = attendanceRes.data.data;
          const presentDays = Array.isArray(records)
            ? records.filter((r: { status: string }) => r.status === "present" || r.status === "admin_override").length
            : 0;
          setAttendance({ total: presentDays, required: 27 });
        }

        if (tasksRes?.data?.data) {
          const taskList = tasksRes.data.data;
          const submitted = Array.isArray(taskList)
            ? taskList.filter((t: { submission?: { status: string } }) => t.submission).length
            : 0;
          const approved = Array.isArray(taskList)
            ? taskList.filter((t: { submission?: { status: string } }) => t.submission?.status === "approved").length
            : 0;
          setTasks({ submitted, approved, total: 3 });
        }

        if (holidayRes?.data?.data) {
          setHolidays(holidayRes.data.data.slice(0, 5));
        }

        analyticsApi.getMyAnalytics().then((res) => {
          if (res.data?.data?.progressScore) {
            setProgressScore(res.data.data.progressScore);
          }
        }).catch(() => {});

        certificateApi.getMyCertificate().then((res) => {
          if (res.data?.data) {
            setCertificate(res.data.data);
          }
        }).catch(() => {});
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const attendancePercent = Math.min(Math.round((attendance.total / attendance.required) * 100), 100);
  const taskPercent = Math.round((tasks.approved / tasks.total) * 100);

  return (
    <DashboardLayout requiredRole="student">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-police-blue-900">Student Dashboard</h1>
          <p className="text-gray-500 mt-1">Your internship progress overview</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6"><div className="h-20 bg-gray-200 rounded" /></CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <>
            {/* Progress Overview */}
            <Card className="bg-gradient-to-r from-police-blue-900 to-police-blue-700 text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Overall Progress</h3>
                  <span className="text-2xl font-bold">{progressScore}%</span>
                </div>
                <Progress value={progressScore} className="h-3 bg-white/20" />
                <div className="flex justify-between mt-2 text-xs text-police-blue-200">
                  <span>Attendance + Tasks + Notes</span>
                  <span>{progressScore >= 75 ? "On Track" : progressScore >= 50 ? "Needs Improvement" : "At Risk"}</span>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <CalendarDays className="h-5 w-5 text-blue-600" />
                    <Badge variant={attendancePercent >= 100 ? "success" : attendancePercent >= 80 ? "default" : "warning"}>
                      {attendancePercent}%
                    </Badge>
                  </div>
                  <p className="text-2xl font-bold">{attendance.total}/{attendance.required}</p>
                  <p className="text-xs text-gray-500 mt-1">Attendance Days</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <ClipboardList className="h-5 w-5 text-green-600" />
                    <Badge variant={tasks.approved === 3 ? "success" : "default"}>
                      {taskPercent}%
                    </Badge>
                  </div>
                  <p className="text-2xl font-bold">{tasks.approved}/{tasks.total}</p>
                  <p className="text-xs text-gray-500 mt-1">Tasks Approved</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <BookOpen className="h-5 w-5 text-purple-600" />
                    <span className="text-xs text-gray-500">Daily Notes</span>
                  </div>
                  <Link href="/dashboard/student/notes" className="text-sm text-police-blue-600 hover:underline font-medium">
                    Open Notepad
                  </Link>
                  <p className="text-xs text-gray-500 mt-1">Document your learning</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <Award className="h-5 w-5 text-amber-600" />
                    <span className="text-xs text-gray-500">Certificate</span>
                  </div>
                  {certificate?.isEligible ? (
                    <Badge variant="success">Eligible</Badge>
                  ) : (
                    <Badge variant="outline">Pending</Badge>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    {certificate?.certificateId ? `ID: ${certificate.certificateId}` : "Complete all requirements"}
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    <Link href="/dashboard/student/attendance" className="p-4 rounded-lg border text-center hover:bg-police-blue-50 transition-colors">
                      <CalendarDays className="h-6 w-6 mx-auto mb-2 text-police-blue-600" />
                      <p className="text-sm font-medium">Mark Attendance</p>
                    </Link>
                    <Link href="/dashboard/student/tasks" className="p-4 rounded-lg border text-center hover:bg-police-blue-50 transition-colors">
                      <ClipboardList className="h-6 w-6 mx-auto mb-2 text-police-blue-600" />
                      <p className="text-sm font-medium">View Tasks</p>
                    </Link>
                    <Link href="/dashboard/student/submissions" className="p-4 rounded-lg border text-center hover:bg-police-blue-50 transition-colors">
                      <Award className="h-6 w-6 mx-auto mb-2 text-police-blue-600" />
                      <p className="text-sm font-medium">Submissions</p>
                    </Link>
                    <Link href="/dashboard/student/notes" className="p-4 rounded-lg border text-center hover:bg-police-blue-50 transition-colors">
                      <BookOpen className="h-6 w-6 mx-auto mb-2 text-police-blue-600" />
                      <p className="text-sm font-medium">Daily Notes</p>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Upcoming Holidays */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Upcoming Holidays
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {holidays.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-4">No upcoming holidays this month.</p>
                  ) : (
                    <div className="space-y-2">
                      {holidays.map((h, i) => (
                        <div key={i} className="flex items-center justify-between p-2 rounded border">
                          <span className="text-sm font-medium">{h.name}</span>
                          <span className="text-xs text-gray-500">
                            {new Date(h.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Risk Alert */}
            {attendance.total < 15 && (
              <Card className="border-red-200 bg-red-50">
                <CardContent className="p-4 flex items-center gap-3">
                  <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
                  <div>
                    <p className="font-medium text-red-800 text-sm">Attendance Alert</p>
                    <p className="text-xs text-red-600">
                      Your attendance is critically low. You need {27 - attendance.total} more days
                      to meet the minimum requirement.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
