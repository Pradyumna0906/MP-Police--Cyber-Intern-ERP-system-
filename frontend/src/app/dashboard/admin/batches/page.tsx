"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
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
import { batchApi, studentApi } from "@/lib/api";
import { Plus, Users, Calendar, BarChart3 } from "lucide-react";
import type { Batch, User } from "@/types";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function BatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [students, setStudents] = useState<User[]>([]);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    description: "",
    maxStudents: 50,
  });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const fetchBatches = async () => {
    try {
      const res = await batchApi.getAll();
      setBatches(res.data?.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError("");
    try {
      await batchApi.create(formData);
      setCreateOpen(false);
      fetchBatches();
      setFormData({ month: new Date().getMonth() + 1, year: new Date().getFullYear(), description: "", maxStudents: 50 });
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || "Failed to create batch");
    } finally {
      setCreating(false);
    }
  };

  const openAssignDialog = async (batch: Batch) => {
    setSelectedBatch(batch);
    try {
      const res = await studentApi.getAll({ limit: "200" });
      const allStudents = res.data?.data || [];
      const batchStudentIds = (batch.students as User[]).map((s) =>
        typeof s === "string" ? s : s._id
      );
      setStudents(allStudents.filter((s: User) => !batchStudentIds.includes(s._id)));
    } catch (err) {
      console.error(err);
    }
    setAssignOpen(true);
  };

  const handleAssignStudents = async () => {
    if (!selectedBatch || selectedStudents.length === 0) return;
    try {
      await batchApi.assignStudents(selectedBatch._id, selectedStudents);
      setAssignOpen(false);
      setSelectedStudents([]);
      fetchBatches();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <DashboardLayout requiredRole="admin">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-police-blue-900">Batch Management</h1>
            <p className="text-gray-500 mt-1">Create and manage internship batches</p>
          </div>
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button className="bg-police-blue-900 hover:bg-police-blue-800">
                <Plus className="h-4 w-4 mr-2" /> Create Batch
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Batch</DialogTitle>
                <DialogDescription>Set up a new monthly internship batch</DialogDescription>
              </DialogHeader>
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm">
                  {error}
                </div>
              )}
              <form onSubmit={handleCreateBatch} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Month</Label>
                    <Select
                      value={String(formData.month)}
                      onValueChange={(v) => setFormData({ ...formData, month: parseInt(v) })}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {MONTHS.map((m, i) => (
                          <SelectItem key={i} value={String(i + 1)}>{m}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Year</Label>
                    <Input
                      type="number"
                      min="2024"
                      max="2030"
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Description (optional)</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Batch description..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Max Students</Label>
                  <Input
                    type="number"
                    min="1"
                    max="200"
                    value={formData.maxStudents}
                    onChange={(e) => setFormData({ ...formData, maxStudents: parseInt(e.target.value) })}
                  />
                </div>
                <Button type="submit" className="w-full bg-police-blue-900" disabled={creating}>
                  {creating ? "Creating..." : "Create Batch"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6"><div className="h-32 bg-gray-200 rounded" /></CardContent>
              </Card>
            ))}
          </div>
        ) : batches.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Calendar className="h-12 w-12 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No batches created yet. Create your first batch to get started.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {batches.map((batch) => (
              <Card key={batch._id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{batch.name}</CardTitle>
                    <Badge variant={batch.isActive ? "default" : "secondary"}>
                      {batch.isActive ? "Active" : "Completed"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Users className="h-4 w-4" />
                      <span>{batch.totalStudents || (batch.students as string[])?.length || 0} / {batch.maxStudents} students</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {new Date(batch.startDate).toLocaleDateString("en-IN")} - {new Date(batch.endDate).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                    {batch.description && (
                      <p className="text-xs text-gray-500 line-clamp-2">{batch.description}</p>
                    )}
                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openAssignDialog(batch)}
                        className="flex-1"
                      >
                        <Users className="h-3 w-3 mr-1" /> Assign
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1" asChild>
                        <a href={`/dashboard/admin/analytics?batch=${batch._id}`}>
                          <BarChart3 className="h-3 w-3 mr-1" /> Analytics
                        </a>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Assign Students Dialog */}
        <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Assign Students to {selectedBatch?.name}</DialogTitle>
              <DialogDescription>Select students to add to this batch</DialogDescription>
            </DialogHeader>
            <div className="max-h-64 overflow-y-auto space-y-2">
              {students.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">No unassigned students available.</p>
              ) : (
                students.map((student) => (
                  <label
                    key={student._id}
                    className="flex items-center gap-3 p-2 rounded border hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedStudents.includes(student._id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedStudents([...selectedStudents, student._id]);
                        } else {
                          setSelectedStudents(selectedStudents.filter((id) => id !== student._id));
                        }
                      }}
                      className="rounded"
                    />
                    <div>
                      <p className="text-sm font-medium">{student.name}</p>
                      <p className="text-xs text-gray-500">{student.email} - {student.college}</p>
                    </div>
                  </label>
                ))
              )}
            </div>
            <Button
              onClick={handleAssignStudents}
              disabled={selectedStudents.length === 0}
              className="bg-police-blue-900"
            >
              Assign {selectedStudents.length} Student(s)
            </Button>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
