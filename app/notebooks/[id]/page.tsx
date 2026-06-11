"use client";

import { UserButton } from "@clerk/nextjs";
import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";

interface Note {
  id: string;
  title: string;
  content: string;
  summary: string | null;
  keyPoints: string | null;
  createdAt: string;
  _count: { flashcards: number };
}

export default function NotebookPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchNotes = useCallback(async () => {
    try {
      const res = await fetch(`/api/notebooks/${id}/notes`);
      if (!res.ok) {
        router.push("/dashboard");
        return;
      }
      const data = await res.json();
      setNotes(data);
    } catch (err) {
      console.error("Failed to fetch notes:", err);
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  async function createNote() {
    if (!title.trim() || !content.trim()) return;
    setSaving(true);

    const res = await fetch(`/api/notebooks/${id}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title.trim(), content: content.trim() }),
    });

    if (res.ok) {
      setTitle("");
      setContent("");
      setShowForm(false);
      fetchNotes();
    }
    setSaving(false);
  }

  async function deleteNote(noteId: string) {
    const confirmed = window.confirm("Delete this note?");
    if (!confirmed) return;

    const res = await fetch(`/api/notes/${noteId}`, { method: "DELETE" });
    if (res.ok) {
      fetchNotes();
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <a
              href="/dashboard"
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              ← Back
            </a>
            <h1 className="text-xl font-bold text-gray-900">AI Study Buddy</h1>
          </div>
          <UserButton />
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">Notes</h2>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            {showForm ? "Cancel" : "+ Add Note"}
          </button>
        </div>

        {/* Create Note Form */}
        {showForm && (
          <div className="bg-white p-6 rounded-lg shadow-sm border mb-6">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Note title"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
            />
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your note content here..."
              rows={8}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
            />
            <button
              onClick={createNote}
              disabled={saving || !title.trim() || !content.trim()}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Note"}
            </button>
          </div>
        )}

        {/* Notes List */}
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : notes.length === 0 ? (
          <p className="text-gray-500">
            No notes yet. Click &quot;+ Add Note&quot; to create one!
          </p>
        ) : (
          <div className="space-y-4">
            {notes.map((note) => (
              <div
                key={note.id}
                className="bg-white p-5 rounded-lg shadow-sm border"
              >
                <div className="flex items-start justify-between">
                  <a
                    href={`/notes/${note.id}`}
                    className="text-lg font-medium text-gray-900 hover:text-blue-600"
                  >
                    {note.title}
                  </a>
                  <button
                    onClick={() => deleteNote(note.id)}
                    className="text-gray-400 hover:text-red-500 text-sm"
                  >
                    Delete
                  </button>
                </div>
                <p className="text-gray-600 mt-2 line-clamp-2">
                  {note.content}
                </p>
                <div className="flex gap-4 mt-3 text-sm text-gray-400">
                  {note.summary && (
                    <span className="text-green-600">✓ Summary</span>
                  )}
                  {note.keyPoints && (
                    <span className="text-green-600">✓ Key Points</span>
                  )}
                  {note._count.flashcards > 0 && (
                    <span className="text-green-600">
                      ✓ {note._count.flashcards} Flashcards
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
