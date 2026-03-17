"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { studentApi, batchApi } from "@/lib/api";
import { Plus, Search, UserPlus } from "lucide-react";
import type { User, Batch } from "@/types";

export default function StudentsPage() {
  const [students, setStudents] = useState<User[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    college: "",
    course: "",
    contact: "",
    batchId: "",
  });

  const fetchStudents = async () => {
    try {
      const params: Record<string, string> = { limit: "100" };
      if (search) params.search = search;
      const res = await studentApi.getAll(params);
      setStudents(res.data?.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBatches = async () => {
    try {
      const res = await batchApi.getAll({ isActive: "true" });
      setBatches(res.data?.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchBatches();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStudents();
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError("");
    setSuccessMsg("");

    try {
      const res = await studentApi.create(formData);
      const { credentials } = res.data?.data || {};
      setSuccessMsg(
        `Student created! User ID: ${credentials?.userId}, Password: ${credentials?.generatedPassword}`
      );
      setFormData({ name: "", email: "", college: "", course: "", contact: "", batchId: "" });
      fetchStudents();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || "Failed to create student");
    } finally {
      setCreating(false);
    }
  };

  return (
    <DashboardLayout requiredRole="admin">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-police-blue-900">Student Management</h1>
            <p className="text-gray-500 mt-1">Register and manage intern students</p>
          </div>
          <Dialog open={createOpen} onOpenChange={(open) => { setCreateOpen(open); setError(""); setSuccessMsg(""); }}>
            <DialogTrigger asChild>
              <Button className="bg-police-blue-900 hover:bg-police-blue-800">
                <UserPlus className="h-4 w-4 mr-2" /> Register Student
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Register New Student</DialogTitle>
                <DialogDescription>System will auto-generate User ID and Password</DialogDescription>
              </DialogHeader>
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm">{error}</div>
              )}
              {successMsg && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-3 py-2 rounded text-sm font-mono">
                  {successMsg}
                </div>
              )}
              <form onSubmit={handleCreateStudent} className="space-y-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="Enter student name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    placeholder="student@email.com"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>College</Label>
                    <Input
                      value={formData.college}
                      onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                      required
                      placeholder="College name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Course</Label>
                    <Input
                      value={formData.course}
                      onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                      required
                      placeholder="B.Tech CSE"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Contact Number</Label>
                  <Input
                    value={formData.contact}
                    onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                    required
                    placeholder="10-digit mobile number"
                    pattern="[6-9]\d{9}"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Assign to Batch (optional)</Label>
                  <Select
                    value={formData.batchId}
                    onValueChange={(v) => setFormData({ ...formData, batchId: v })}
                  >
                    <SelectTrigger><SelectValue placeholder="Select batch" /></SelectTrigger>
                    <SelectContent>
                      {batches.map((b) => (
                        <SelectItem key={b._id} value={b._id}>{b.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full bg-police-blue-900" disabled={creating}>
                  {creating ? "Registering..." : "Register Student"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            className="pl-10"
            placeholder="Search students by name, email, college..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4"><div className="h-12 bg-gray-200 rounded" /></CardContent>
              </Card>
            ))}
          </div>
        ) : students.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Plus className="h-12 w-12 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No students found. Register your first student.</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Student</th>
                      <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase hidden md:table-cell">College</th>
                      <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase hidden lg:table-cell">Course</th>
                      <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase hidden sm:table-cell">Batch</th>
                      <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {students.map((student) => (
                      <tr key={student._id} className="hover:bg-gray-50">
                        <td className="p-4">
                          <div>
                            <p className="font-medium text-sm">{student.name}</p>
                            <p className="text-xs text-gray-500">{student.email}</p>
                            <p className="text-xs text-gray-400">{student.userId}</p>
                          </div>
                        </td>
                        <td className="p-4 text-sm text-gray-600 hidden md:table-cell">{student.college}</td>
                        <td className="p-4 text-sm text-gray-600 hidden lg:table-cell">{student.course}</td>
                        <td className="p-4 text-sm hidden sm:table-cell">
                          {student.batch ? (
                            <span className="text-sm">{(student.batch as Batch).name || "Assigned"}</span>
                          ) : (
                            <span className="text-gray-400 text-sm">Unassigned</span>
                          )}
                        </td>
                        <td className="p-4">
                          <Badge variant={student.isActive ? "success" : "destructive"}>
                            {student.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
