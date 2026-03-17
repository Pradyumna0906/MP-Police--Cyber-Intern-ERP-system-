"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { batchApi, analyticsApi } from "@/lib/api";
import type { Batch, BatchAnalytics, StudentAnalytics } from "@/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { AlertTriangle, TrendingUp, Users } from "lucide-react";

const COLORS = ["#1a237e", "#3f51b5", "#7986cb", "#c5cae9"];

export default function AnalyticsPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [selectedBatch, setSelectedBatch] = useState("");
  const [analytics, setAnalytics] = useState<BatchAnalytics | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    batchApi.getAll().then((res) => {
      const data = res.data?.data || [];
      setBatches(data);
      if (data.length > 0) {
        setSelectedBatch(data[0]._id);
      }
    });
  }, []);

  useEffect(() => {
    if (!selectedBatch) return;
    setLoading(true);
    analyticsApi
      .getBatchAnalytics(selectedBatch)
      .then((res) => {
        setAnalytics(res.data?.data || null);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedBatch]);

  const riskColor = (level: string) => {
    switch (level) {
      case "high": return "destructive";
      case "medium": return "warning";
      default: return "success";
    }
  };

  const chartData = analytics?.students?.map((s: StudentAnalytics) => ({
    name: s.student.name.split(" ")[0],
    score: s.progressScore,
    attendance: s.attendanceDays,
  })) || [];

  const riskDistribution = analytics?.students
    ? [
        { name: "Low Risk", value: analytics.students.filter((s) => s.riskLevel === "low").length },
        { name: "Medium Risk", value: analytics.students.filter((s) => s.riskLevel === "medium").length },
        { name: "High Risk", value: analytics.students.filter((s) => s.riskLevel === "high").length },
      ]
    : [];

  return (
    <DashboardLayout requiredRole="admin">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-police-blue-900">Analytics Dashboard</h1>
            <p className="text-gray-500 mt-1">Performance metrics and insights</p>
          </div>
          <Select value={selectedBatch} onValueChange={setSelectedBatch}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Select batch" />
            </SelectTrigger>
            <SelectContent>
              {batches.map((b) => (
                <SelectItem key={b._id} value={b._id}>{b.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6"><div className="h-20 bg-gray-200 rounded" /></CardContent>
              </Card>
            ))}
          </div>
        ) : analytics ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 rounded-full">
                      <TrendingUp className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Batch Average</p>
                      <p className="text-2xl font-bold">{analytics.batchAverage}%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-50 rounded-full">
                      <Users className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total Students</p>
                      <p className="text-2xl font-bold">{analytics.totalStudents}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-50 rounded-full">
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">At Risk</p>
                      <p className="text-2xl font-bold">{analytics.riskStudents?.length || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Student Progress Scores</CardTitle>
                </CardHeader>
                <CardContent>
                  {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" fontSize={12} />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="score" fill="#1a237e" name="Progress Score" />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-gray-500 text-center py-8">No data available</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Risk Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  {riskDistribution.some((d) => d.value > 0) ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={riskDistribution.filter((d) => d.value > 0)}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${value}`}
                        >
                          {riskDistribution.map((_entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-gray-500 text-center py-8">No data available</p>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Student Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analytics.students?.map((student: StudentAnalytics) => (
                    <div key={student.student._id} className="flex items-center gap-4 p-3 rounded-lg border">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{student.student.name}</p>
                        <p className="text-xs text-gray-500">{student.student.userId}</p>
                      </div>
                      <div className="hidden sm:block w-32">
                        <Progress value={student.progressScore} className="h-2" />
                        <p className="text-xs text-gray-500 mt-1">{student.progressScore}%</p>
                      </div>
                      <div className="text-right hidden md:block">
                        <p className="text-xs text-gray-500">Attendance: {student.attendanceDays}/27</p>
                        <p className="text-xs text-gray-500">Tasks: {student.tasksApproved}/3</p>
                      </div>
                      <Badge variant={riskColor(student.riskLevel) as "destructive" | "warning" | "success"}>
                        {student.riskLevel}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-gray-500">Select a batch to view analytics</p>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
