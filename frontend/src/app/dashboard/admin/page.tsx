"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { batchApi, studentApi } from "@/lib/api";
import { Users, Calendar, ClipboardList, TrendingUp } from "lucide-react";
import Link from "next/link";

interface BatchSummary {
  _id: string;
  name: string;
  month: number;
  year: number;
  isActive: boolean;
  students: string[];
  totalStudents?: number;
}

export default function AdminDashboard() {
  const [batches, setBatches] = useState<BatchSummary[]>([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [batchRes, studentRes] = await Promise.all([
          batchApi.getAll(),
          studentApi.getAll({ limit: "1" }),
        ]);
        setBatches(batchRes.data?.data || []);
        setTotalStudents(studentRes.data?.pagination?.total || 0);
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const activeBatches = batches.filter((b) => b.isActive);

  const stats = [
    {
      title: "Total Students",
      value: totalStudents,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Active Batches",
      value: activeBatches.length,
      icon: Calendar,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      title: "Total Batches",
      value: batches.length,
      icon: ClipboardList,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      title: "Program Status",
      value: "Active",
      icon: TrendingUp,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
  ];

  return (
    <DashboardLayout requiredRole="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-police-blue-900">Admin Dashboard</h1>
          <p className="text-gray-500 mt-1">Cyber Headquarters - Internship Program Overview</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-16 bg-gray-200 rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat) => (
                <Card key={stat.title}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500">{stat.title}</p>
                        <p className="text-2xl font-bold mt-1">{stat.value}</p>
                      </div>
                      <div className={`p-3 rounded-full ${stat.bg}`}>
                        <stat.icon className={`h-5 w-5 ${stat.color}`} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recent Batches</CardTitle>
                </CardHeader>
                <CardContent>
                  {batches.length === 0 ? (
                    <p className="text-gray-500 text-sm">No batches created yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {batches.slice(0, 5).map((batch) => (
                        <Link
                          key={batch._id}
                          href={`/dashboard/admin/batches?id=${batch._id}`}
                          className="flex items-center justify-between p-3 rounded-lg border hover:bg-gray-50 transition-colors"
                        >
                          <div>
                            <p className="font-medium text-sm">{batch.name}</p>
                            <p className="text-xs text-gray-500">
                              {batch.totalStudents || batch.students?.length || 0} students
                            </p>
                          </div>
                          <Badge variant={batch.isActive ? "default" : "secondary"}>
                            {batch.isActive ? "Active" : "Completed"}
                          </Badge>
                        </Link>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      href="/dashboard/admin/batches"
                      className="p-4 rounded-lg border text-center hover:bg-police-blue-50 transition-colors"
                    >
                      <Calendar className="h-6 w-6 mx-auto mb-2 text-police-blue-600" />
                      <p className="text-sm font-medium">Manage Batches</p>
                    </Link>
                    <Link
                      href="/dashboard/admin/students"
                      className="p-4 rounded-lg border text-center hover:bg-police-blue-50 transition-colors"
                    >
                      <Users className="h-6 w-6 mx-auto mb-2 text-police-blue-600" />
                      <p className="text-sm font-medium">Manage Students</p>
                    </Link>
                    <Link
                      href="/dashboard/admin/analytics"
                      className="p-4 rounded-lg border text-center hover:bg-police-blue-50 transition-colors"
                    >
                      <TrendingUp className="h-6 w-6 mx-auto mb-2 text-police-blue-600" />
                      <p className="text-sm font-medium">View Analytics</p>
                    </Link>
                    <Link
                      href="/dashboard/admin/certificates"
                      className="p-4 rounded-lg border text-center hover:bg-police-blue-50 transition-colors"
                    >
                      <ClipboardList className="h-6 w-6 mx-auto mb-2 text-police-blue-600" />
                      <p className="text-sm font-medium">Certificates</p>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
