"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { taskApi } from "@/lib/api";
import { ClipboardList, Upload, CheckCircle, Clock, AlertCircle } from "lucide-react";
import type { Task } from "@/types";
import Link from "next/link";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    taskApi
      .getMyTasks()
      .then((res) => setTasks(res.data?.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const taskTypeLabel = (type: string) => {
    switch (type) {
      case "awareness_program": return "Cyber Awareness Program";
      case "software_project": return "Software Project";
      case "final_presentation": return "Final Presentation";
      default: return type;
    }
  };

  const submissionStatus = (task: Task) => {
    if (!task.submission) return "pending";
    return task.submission.status;
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge variant="success"><CheckCircle className="h-3 w-3 mr-1" />Approved</Badge>;
      case "submitted":
      case "under_review":
        return <Badge variant="default"><Clock className="h-3 w-3 mr-1" />Under Review</Badge>;
      case "rejected":
        return <Badge variant="destructive"><AlertCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="outline"><Upload className="h-3 w-3 mr-1" />Not Submitted</Badge>;
    }
  };

  return (
    <DashboardLayout requiredRole="student">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-police-blue-900">Internship Tasks</h1>
          <p className="text-gray-500 mt-1">Complete all 3 mandatory tasks</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6"><div className="h-24 bg-gray-200 rounded" /></CardContent>
              </Card>
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <ClipboardList className="h-12 w-12 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No tasks assigned yet. Tasks will appear once your batch coordinator creates them.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {tasks.map((task) => {
              const status = submissionStatus(task);
              return (
                <Card key={task._id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-lg">{task.title}</h3>
                          {statusBadge(status)}
                        </div>
                        <Badge variant="outline" className="mb-2">{taskTypeLabel(task.type)}</Badge>
                        <p className="text-sm text-gray-600 mt-2">{task.description}</p>
                        {task.dueDate && (
                          <p className="text-xs text-gray-500 mt-2">
                            Due: {new Date(task.dueDate).toLocaleDateString("en-IN", {
                              day: "numeric", month: "long", year: "numeric",
                            })}
                          </p>
                        )}
                        {task.requirements && task.requirements.length > 0 && (
                          <div className="mt-3">
                            <p className="text-xs font-medium text-gray-500 mb-1">Requirements:</p>
                            <ul className="list-disc list-inside text-xs text-gray-600 space-y-1">
                              {task.requirements.map((req, i) => (
                                <li key={i}>{req}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {task.submission?.score !== undefined && (
                          <p className="text-sm mt-2 font-medium">
                            Score: {task.submission.score}/{task.maxScore}
                          </p>
                        )}
                        {task.submission?.reviewComments && (
                          <p className="text-sm text-gray-600 mt-1 italic">
                            Review: {task.submission.reviewComments}
                          </p>
                        )}
                      </div>
                      {status === "pending" || status === "rejected" ? (
                        <Link href={`/dashboard/student/submissions?taskId=${task._id}&type=${task.type}`}>
                          <Button className="bg-police-blue-900 hover:bg-police-blue-800">
                            <Upload className="h-4 w-4 mr-2" />
                            {status === "rejected" ? "Resubmit" : "Submit"}
                          </Button>
                        </Link>
                      ) : null}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
