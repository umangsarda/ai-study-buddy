"use client";

import { UserButton } from "@clerk/nextjs";
import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";

interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

interface NoteData {
  id: string;
  title: string;
  content: string;
  summary: string | null;
  keyPoints: string | null;
  notebookId: string;
  notebook: { title: string };
  flashcards: Flashcard[];
}

export default function NotePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [note, setNote] = useState<NoteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState("");
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");

  const fetchNote = useCallback(async () => {
    try {
      const res = await fetch(`/api/notes/${id}`);
      if (!res.ok) {
        router.push("/dashboard");
        return;
      }
      const data = await res.json();
      setNote(data);
      setEditTitle(data.title);
      setEditContent(data.content);
    } catch (err) {
      console.error("Failed to fetch note:", err);
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    fetchNote();
  }, [fetchNote]);

  async function saveEdit() {
    const res = await fetch(`/api/notes/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: editTitle, content: editContent }),
    });

    if (res.ok) {
      setEditing(false);
      fetchNote();
    }
  }

  async function runAiAction(action: string) {
    setAiLoading(action);
    try {
      const res = await fetch(`/api/notes/${id}/ai`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });

      if (res.ok) {
        fetchNote();
      } else {
        const err = await res.json();
        alert(err.error || "AI action failed");
      }
    } catch (err) {
      console.error("AI action failed:", err);
      alert("AI action failed. Please try again.");
    } finally {
      setAiLoading("");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!note) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <a
              href={`/notebooks/${note.notebookId}`}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              ← {note.notebook.title}
            </a>
            <h1 className="text-xl font-bold text-gray-900">AI Study Buddy</h1>
          </div>
          <UserButton />
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Note Title & Content */}
        <div className="bg-white p-6 rounded-lg shadow-sm border mb-6">
          {editing ? (
            <>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-3 text-xl font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              />
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                rows={12}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              />
              <div className="flex gap-2">
                <button
                  onClick={saveEdit}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                >
                  Save
                </button>
                <button
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start justify-between">
                <h2 className="text-2xl font-semibold text-gray-900">
                  {note.title}
                </h2>
                <button
                  onClick={() => setEditing(true)}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  Edit
                </button>
              </div>
              <p className="text-gray-700 mt-4 whitespace-pre-wrap">
                {note.content}
              </p>
            </>
          )}
        </div>

        {/* AI Actions */}
        <div className="bg-white p-6 rounded-lg shadow-sm border mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            AI Actions
          </h3>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => runAiAction("summarize")}
              disabled={aiLoading !== ""}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
            >
              {aiLoading === "summarize" ? "Generating..." : "Summarize"}
            </button>
            <button
              onClick={() => runAiAction("keypoints")}
              disabled={aiLoading !== ""}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
            >
              {aiLoading === "keypoints" ? "Generating..." : "Key Points"}
            </button>
            <button
              onClick={() => runAiAction("flashcards")}
              disabled={aiLoading !== ""}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
            >
              {aiLoading === "flashcards"
                ? "Generating..."
                : "Generate Flashcards"}
            </button>
          </div>
        </div>

        {/* Summary */}
        {note.summary && (
          <div className="bg-white p-6 rounded-lg shadow-sm border mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Summary
            </h3>
            <p className="text-gray-700 whitespace-pre-wrap">{note.summary}</p>
          </div>
        )}

        {/* Key Points */}
        {note.keyPoints && (
          <div className="bg-white p-6 rounded-lg shadow-sm border mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Key Points
            </h3>
            <p className="text-gray-700 whitespace-pre-wrap">
              {note.keyPoints}
            </p>
          </div>
        )}

        {/* Flashcards */}
        {note.flashcards.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow-sm border mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Flashcards ({note.flashcards.length})
            </h3>
            <div className="space-y-3">
              {note.flashcards.map((card, i) => (
                <div key={card.id} className="p-4 bg-gray-50 rounded-lg">
                  <p className="font-medium text-gray-900">
                    Q{i + 1}: {card.question}
                  </p>
                  <p className="text-gray-600 mt-1">A: {card.answer}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
