"use client";

import { useEffect, useState, useCallback } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { dailyNoteApi } from "@/lib/api";
import { BookOpen, Save, Calendar, History } from "lucide-react";
import type { DailyNote } from "@/types";

export default function NotesPage() {
  const [content, setContent] = useState("");
  const [notes, setNotes] = useState<DailyNote[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [saving, setSaving] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentNoteId, setCurrentNoteId] = useState<string | null>(null);

  const fetchNotes = useCallback(async () => {
    try {
      const res = await dailyNoteApi.getMyNotes();
      setNotes(res.data?.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadNote = useCallback(async (date: string) => {
    try {
      const res = await dailyNoteApi.getNoteByDate(date);
      if (res.data?.data) {
        setContent(res.data.data.content);
        setCurrentNoteId(res.data.data._id);
      } else {
        setContent("");
        setCurrentNoteId(null);
      }
    } catch {
      setContent("");
      setCurrentNoteId(null);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
    loadNote(selectedDate);
  }, [fetchNotes, loadNote, selectedDate]);

  // Auto-save every 30 seconds
  useEffect(() => {
    if (!content) return;
    const timer = setTimeout(async () => {
      try {
        setAutoSaveStatus("Saving...");
        await dailyNoteApi.save({ content, date: selectedDate });
        setAutoSaveStatus("Saved");
        setTimeout(() => setAutoSaveStatus(""), 2000);
      } catch {
        setAutoSaveStatus("Save failed");
      }
    }, 30000);

    return () => clearTimeout(timer);
  }, [content, selectedDate]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await dailyNoteApi.save({ content, date: selectedDate });
      setAutoSaveStatus("Saved");
      fetchNotes();
      setTimeout(() => setAutoSaveStatus(""), 2000);
    } catch (err) {
      console.error(err);
      setAutoSaveStatus("Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout requiredRole="student">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-police-blue-900">Daily Learning Notes</h1>
            <p className="text-gray-500 mt-1">Document your daily learning journey</p>
          </div>
          <div className="flex items-center gap-3">
            {autoSaveStatus && (
              <Badge variant="outline" className="text-xs">{autoSaveStatus}</Badge>
            )}
            <Button onClick={handleSave} disabled={saving} className="bg-police-blue-900">
              <Save className="h-4 w-4 mr-2" />
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Note Editor */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    {new Date(selectedDate).toLocaleDateString("en-IN", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </CardTitle>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="text-sm border rounded px-2 py-1"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write about what you learned today...

- Topics studied
- Tasks completed
- New skills learned
- Challenges faced
- Plans for tomorrow"
                  rows={20}
                  className="font-mono text-sm resize-none"
                />
              </CardContent>
            </Card>
          </div>

          {/* Notes History */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <History className="h-5 w-5" /> History
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="animate-pulse space-y-2">
                    {[1, 2, 3].map((i) => <div key={i} className="h-8 bg-gray-200 rounded" />)}
                  </div>
                ) : notes.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">No notes yet.</p>
                ) : (
                  <div className="space-y-1 max-h-96 overflow-y-auto">
                    {notes.map((note) => {
                      const noteDate = new Date(note.date).toISOString().split("T")[0];
                      return (
                        <button
                          key={note._id}
                          onClick={() => setSelectedDate(noteDate)}
                          className={`w-full text-left px-3 py-2 rounded text-sm transition-colors ${
                            noteDate === selectedDate
                              ? "bg-police-blue-50 text-police-blue-900 font-medium"
                              : "hover:bg-gray-50 text-gray-600"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <Calendar className="h-3 w-3 shrink-0" />
                            {new Date(note.date).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                            })}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
