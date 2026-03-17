"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { taskApi, awarenessApi, projectApi } from "@/lib/api";
import { Upload, FileText, Camera, Github, Presentation } from "lucide-react";

function SubmissionContent() {
  const searchParams = useSearchParams();
  const taskId = searchParams.get("taskId") || "";
  const taskType = searchParams.get("type") || "awareness_program";

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Awareness form
  const [awarenessData, setAwarenessData] = useState({
    institutionName: "",
    institutionType: "school",
    location: "",
    date: "",
    audienceSize: "",
    awarenessTopic: "",
    description: "",
  });
  const [awarenessPhotos, setAwarenessPhotos] = useState<FileList | null>(null);
  const [awarenessReport, setAwarenessReport] = useState<File | null>(null);

  // Project form
  const [projectData, setProjectData] = useState({
    title: "",
    description: "",
    githubUrl: "",
    technologies: "",
  });
  const [projectScreenshots, setProjectScreenshots] = useState<FileList | null>(null);
  const [projectDoc, setProjectDoc] = useState<File | null>(null);
  const [projectVideo, setProjectVideo] = useState<File | null>(null);

  // Presentation form
  const [presentationFile, setPresentationFile] = useState<File | null>(null);
  const [presentationSummary, setPresentationSummary] = useState("");

  const handleAwarenessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      Object.entries(awarenessData).forEach(([key, val]) => formData.append(key, val));
      if (awarenessPhotos) {
        Array.from(awarenessPhotos).forEach((f) => formData.append("photos", f));
      }
      if (awarenessReport) formData.append("reportPdf", awarenessReport);

      await awarenessApi.create(formData);
      setSuccess("Awareness report submitted successfully!");
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("title", projectData.title);
      formData.append("description", projectData.description);
      formData.append("githubUrl", projectData.githubUrl);
      formData.append("technologies", projectData.technologies);
      if (projectScreenshots) {
        Array.from(projectScreenshots).forEach((f) => formData.append("screenshots", f));
      }
      if (projectDoc) formData.append("documentation", projectDoc);
      if (projectVideo) formData.append("demoVideo", projectVideo);

      await projectApi.submit(formData);
      setSuccess("Project submitted successfully!");
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePresentationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      if (presentationFile) formData.append("file", presentationFile);
      formData.append("summary", presentationSummary);

      await projectApi.submitPresentation(formData);
      setSuccess("Presentation submitted successfully!");
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  const defaultTab = taskType === "software_project" ? "project" : taskType === "final_presentation" ? "presentation" : "awareness";

  return (
    <DashboardLayout requiredRole="student">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-police-blue-900">Task Submissions</h1>
          <p className="text-gray-500 mt-1">Upload your task deliverables</p>
        </div>

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md text-sm">{success}</div>
        )}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">{error}</div>
        )}

        <Tabs defaultValue={defaultTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="awareness">Awareness</TabsTrigger>
            <TabsTrigger value="project">Project</TabsTrigger>
            <TabsTrigger value="presentation">Presentation</TabsTrigger>
          </TabsList>

          <TabsContent value="awareness">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Camera className="h-5 w-5" /> Cyber Awareness Program
                </CardTitle>
                <CardDescription>Submit details of your awareness session</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAwarenessSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Institution Name</Label>
                      <Input
                        value={awarenessData.institutionName}
                        onChange={(e) => setAwarenessData({ ...awarenessData, institutionName: e.target.value })}
                        required
                        placeholder="School/College name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Institution Type</Label>
                      <select
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        value={awarenessData.institutionType}
                        onChange={(e) => setAwarenessData({ ...awarenessData, institutionType: e.target.value })}
                      >
                        <option value="school">School</option>
                        <option value="college">College</option>
                        <option value="institution">Institution</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label>Location</Label>
                      <Input
                        value={awarenessData.location}
                        onChange={(e) => setAwarenessData({ ...awarenessData, location: e.target.value })}
                        required
                        placeholder="City, State"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Date of Session</Label>
                      <Input
                        type="date"
                        value={awarenessData.date}
                        onChange={(e) => setAwarenessData({ ...awarenessData, date: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Audience Size</Label>
                      <Input
                        type="number"
                        value={awarenessData.audienceSize}
                        onChange={(e) => setAwarenessData({ ...awarenessData, audienceSize: e.target.value })}
                        required
                        min="1"
                        placeholder="Number of attendees"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Awareness Topic</Label>
                      <Input
                        value={awarenessData.awarenessTopic}
                        onChange={(e) => setAwarenessData({ ...awarenessData, awarenessTopic: e.target.value })}
                        required
                        placeholder="e.g., Online Safety"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      value={awarenessData.description}
                      onChange={(e) => setAwarenessData({ ...awarenessData, description: e.target.value })}
                      required
                      placeholder="Describe the awareness session..."
                      rows={4}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Photos (max 10)</Label>
                      <Input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => setAwarenessPhotos(e.target.files)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Report PDF</Label>
                      <Input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => setAwarenessReport(e.target.files?.[0] || null)}
                      />
                    </div>
                  </div>
                  <Button type="submit" className="bg-police-blue-900" disabled={submitting}>
                    <Upload className="h-4 w-4 mr-2" />
                    {submitting ? "Submitting..." : "Submit Report"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="project">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Github className="h-5 w-5" /> Software Project
                </CardTitle>
                <CardDescription>Submit your software project details</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleProjectSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Project Title</Label>
                      <Input
                        value={projectData.title}
                        onChange={(e) => setProjectData({ ...projectData, title: e.target.value })}
                        required
                        placeholder="Project name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>GitHub Repository URL</Label>
                      <Input
                        value={projectData.githubUrl}
                        onChange={(e) => setProjectData({ ...projectData, githubUrl: e.target.value })}
                        placeholder="https://github.com/..."
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      value={projectData.description}
                      onChange={(e) => setProjectData({ ...projectData, description: e.target.value })}
                      required
                      placeholder="Describe your project..."
                      rows={4}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Technologies Used</Label>
                    <Input
                      value={projectData.technologies}
                      onChange={(e) => setProjectData({ ...projectData, technologies: e.target.value })}
                      placeholder="React, Node.js, MongoDB (comma-separated)"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Screenshots</Label>
                      <Input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => setProjectScreenshots(e.target.files)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Documentation (PDF)</Label>
                      <Input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => setProjectDoc(e.target.files?.[0] || null)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Demo Video</Label>
                      <Input
                        type="file"
                        accept="video/*"
                        onChange={(e) => setProjectVideo(e.target.files?.[0] || null)}
                      />
                    </div>
                  </div>
                  <Button type="submit" className="bg-police-blue-900" disabled={submitting}>
                    <Upload className="h-4 w-4 mr-2" />
                    {submitting ? "Submitting..." : "Submit Project"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="presentation">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Presentation className="h-5 w-5" /> Final Presentation
                </CardTitle>
                <CardDescription>Upload your final presentation</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePresentationSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Presentation File (PPT/PDF)</Label>
                    <Input
                      type="file"
                      accept=".ppt,.pptx,.pdf"
                      onChange={(e) => setPresentationFile(e.target.files?.[0] || null)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Project Summary</Label>
                    <Textarea
                      value={presentationSummary}
                      onChange={(e) => setPresentationSummary(e.target.value)}
                      required
                      placeholder="Summarize your project and key findings..."
                      rows={4}
                    />
                  </div>
                  <Button type="submit" className="bg-police-blue-900" disabled={submitting}>
                    <Upload className="h-4 w-4 mr-2" />
                    {submitting ? "Submitting..." : "Submit Presentation"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

export default function SubmissionsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><p>Loading...</p></div>}>
      <SubmissionContent />
    </Suspense>
  );
}
