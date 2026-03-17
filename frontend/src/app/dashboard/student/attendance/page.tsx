"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { attendanceApi, holidayApi } from "@/lib/api";
import { CalendarDays, CheckCircle, Clock, XCircle } from "lucide-react";
import type { AttendanceRecord, Holiday } from "@/types";

export default function AttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [todayMarked, setTodayMarked] = useState(false);
  const [marking, setMarking] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
    try {
      const now = new Date();
      const [attendanceRes, holidayRes] = await Promise.all([
        attendanceApi.getMyAttendance(),
        holidayApi.getMonthlyHolidays({
          month: String(now.getMonth() + 1),
          year: String(now.getFullYear()),
        }).catch(() => null),
      ]);

      const data = attendanceRes.data?.data || [];
      setRecords(data);

      const today = now.toISOString().split("T")[0];
      setTodayMarked(data.some((r: AttendanceRecord) => r.date.startsWith(today) && r.status === "present"));

      if (holidayRes?.data?.data) {
        setHolidays(holidayRes.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleMarkAttendance = async () => {
    setMarking(true);
    setError("");
    setSuccess("");
    try {
      await attendanceApi.markAttendance();
      setSuccess("Attendance marked successfully!");
      setTodayMarked(true);
      fetchData();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || "Failed to mark attendance");
    } finally {
      setMarking(false);
    }
  };

  const presentCount = records.filter(
    (r) => r.status === "present" || r.status === "admin_override"
  ).length;

  const isHolidayToday = holidays.some(
    (h) => new Date(h.date).toDateString() === new Date().toDateString()
  );

  const statusIcon = (status: string) => {
    switch (status) {
      case "present":
      case "admin_override":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "holiday":
        return <CalendarDays className="h-4 w-4 text-blue-500" />;
      default:
        return <XCircle className="h-4 w-4 text-red-500" />;
    }
  };

  return (
    <DashboardLayout requiredRole="student">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-police-blue-900">Attendance</h1>
          <p className="text-gray-500 mt-1">Track your daily attendance</p>
        </div>

        {/* Mark Attendance */}
        <Card className="bg-gradient-to-r from-police-blue-900 to-police-blue-700 text-white">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold">Today&apos;s Attendance</h3>
                <p className="text-police-blue-200 text-sm mt-1">
                  {new Date().toLocaleDateString("en-IN", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
              {isHolidayToday ? (
                <Badge className="bg-blue-500 text-white">Holiday</Badge>
              ) : todayMarked ? (
                <Badge className="bg-green-500 text-white">
                  <CheckCircle className="h-3 w-3 mr-1" /> Marked
                </Badge>
              ) : (
                <Button
                  onClick={handleMarkAttendance}
                  disabled={marking}
                  className="bg-white text-police-blue-900 hover:bg-white/90"
                >
                  <Clock className="h-4 w-4 mr-2" />
                  {marking ? "Marking..." : "Mark Attendance"}
                </Button>
              )}
            </div>
            {error && <p className="text-red-300 text-sm mt-3">{error}</p>}
            {success && <p className="text-green-300 text-sm mt-3">{success}</p>}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-3xl font-bold text-green-600">{presentCount}</p>
              <p className="text-sm text-gray-500 mt-1">Days Present</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-3xl font-bold text-police-blue-900">27</p>
              <p className="text-sm text-gray-500 mt-1">Required Days</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-3xl font-bold text-amber-600">
                {Math.max(0, 27 - presentCount)}
              </p>
              <p className="text-sm text-gray-500 mt-1">Days Remaining</p>
            </CardContent>
          </Card>
        </div>

        {/* Attendance Records */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Attendance History</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="animate-pulse space-y-2">
                {[1, 2, 3].map((i) => <div key={i} className="h-10 bg-gray-200 rounded" />)}
              </div>
            ) : records.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No attendance records yet.</p>
            ) : (
              <div className="space-y-2">
                {records
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .map((record) => (
                    <div
                      key={record._id}
                      className="flex items-center justify-between p-3 rounded-lg border"
                    >
                      <div className="flex items-center gap-3">
                        {statusIcon(record.status)}
                        <div>
                          <p className="text-sm font-medium">
                            {new Date(record.date).toLocaleDateString("en-IN", {
                              weekday: "short",
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                          {record.loginTime && (
                            <p className="text-xs text-gray-500">
                              Login: {new Date(record.loginTime).toLocaleTimeString("en-IN")}
                            </p>
                          )}
                        </div>
                      </div>
                      <Badge
                        variant={
                          record.status === "present" || record.status === "admin_override"
                            ? "success"
                            : record.status === "holiday"
                            ? "default"
                            : "destructive"
                        }
                      >
                        {record.status === "admin_override" ? "Override" : record.status}
                      </Badge>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
