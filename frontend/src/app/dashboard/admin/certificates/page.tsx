"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { batchApi, certificateApi } from "@/lib/api";
import type { Batch, Certificate } from "@/types";
import { Award, Download, CheckCircle, XCircle } from "lucide-react";

export default function CertificatesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [selectedBatch, setSelectedBatch] = useState("");
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [batchStudents, setBatchStudents] = useState<{ _id: string; name: string; userId: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState<string | null>(null);

  useEffect(() => {
    batchApi.getAll().then((res) => {
      setBatches(res.data?.data || []);
    });
  }, []);

  useEffect(() => {
    if (!selectedBatch) return;
    setLoading(true);
    Promise.all([
      certificateApi.getBatchCertificates(selectedBatch),
      batchApi.getById(selectedBatch),
    ])
      .then(([certRes, batchRes]) => {
        setCertificates(certRes.data?.data || []);
        const batch = batchRes.data?.data;
        setBatchStudents(
          batch?.students?.map((s: { _id: string; name: string; userId: string }) => ({
            _id: s._id,
            name: s.name,
            userId: s.userId,
          })) || []
        );
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedBatch]);

  const handleGenerate = async (studentId: string) => {
    setGenerating(studentId);
    try {
      await certificateApi.generate(studentId, selectedBatch);
      const certRes = await certificateApi.getBatchCertificates(selectedBatch);
      setCertificates(certRes.data?.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(null);
    }
  };

  const getCertForStudent = (studentId: string) =>
    certificates.find(
      (c) => (typeof c.student === "string" ? c.student : c.student._id) === studentId
    );

  return (
    <DashboardLayout requiredRole="admin">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-police-blue-900">Certificate Management</h1>
            <p className="text-gray-500 mt-1">Generate internship completion certificates</p>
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

        {!selectedBatch ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Award className="h-12 w-12 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">Select a batch to manage certificates</p>
            </CardContent>
          </Card>
        ) : loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4"><div className="h-12 bg-gray-200 rounded" /></CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Students ({batchStudents.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {batchStudents.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No students in this batch.</p>
              ) : (
                <div className="space-y-3">
                  {batchStudents.map((student) => {
                    const cert = getCertForStudent(student._id);
                    return (
                      <div
                        key={student._id}
                        className="flex items-center justify-between p-4 rounded-lg border"
                      >
                        <div>
                          <p className="font-medium text-sm">{student.name}</p>
                          <p className="text-xs text-gray-500">{student.userId}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          {cert ? (
                            <>
                              <div className="text-right hidden sm:block">
                                <p className="text-xs text-gray-500">ID: {cert.certificateId}</p>
                                <div className="flex items-center gap-1 text-xs">
                                  {cert.isEligible ? (
                                    <CheckCircle className="h-3 w-3 text-green-500" />
                                  ) : (
                                    <XCircle className="h-3 w-3 text-red-500" />
                                  )}
                                  <span>
                                    Attendance: {cert.attendanceDays}/27
                                  </span>
                                </div>
                              </div>
                              <Badge variant={cert.isEligible ? "success" : "warning"}>
                                {cert.isEligible ? "Eligible" : "Not Eligible"}
                              </Badge>
                              {cert.pdfUrl && (
                                <Button size="sm" variant="outline" asChild>
                                  <a
                                    href={`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}${cert.pdfUrl}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    <Download className="h-3 w-3 mr-1" /> PDF
                                  </a>
                                </Button>
                              )}
                            </>
                          ) : (
                            <Button
                              size="sm"
                              className="bg-police-blue-900"
                              onClick={() => handleGenerate(student._id)}
                              disabled={generating === student._id}
                            >
                              {generating === student._id ? "Generating..." : "Generate"}
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
