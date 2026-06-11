"use client";

import { UserButton } from "@clerk/nextjs";
import { useEffect, useState, useCallback } from "react";

interface Notebook {
  id: string;
  title: string;
  createdAt: string;
  _count: { notes: number };
}

export default function DashboardPage() {
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchNotebooks = useCallback(async () => {
    try {
      const res = await fetch("/api/notebooks");
      const data = await res.json();
      setNotebooks(data);
    } catch (err) {
      console.error("Failed to fetch notebooks:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotebooks();
  }, [fetchNotebooks]);

  async function createNotebook() {
    if (!title.trim()) return;

    const res = await fetch("/api/notebooks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title.trim() }),
    });

    if (res.ok) {
      setTitle("");
      fetchNotebooks();
    }
  }

  async function deleteNotebook(id: string) {
    const confirmed = window.confirm(
      "Delete this notebook? All notes inside will be deleted too.",
    );
    if (!confirmed) return;

    const res = await fetch(`/api/notebooks/${id}`, { method: "DELETE" });

    if (res.ok) {
      fetchNotebooks();
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">AI Study Buddy</h1>
          <UserButton />
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">
          My Notebooks
        </h2>

        {/* Create Notebook */}
        <div className="flex gap-3 mb-8">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && createNotebook()}
            placeholder="New notebook name (e.g. Algorithms, Web Dev)"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
          />
          <button
            onClick={createNotebook}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Create
          </button>
        </div>

        {/* Notebooks List */}
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : notebooks.length === 0 ? (
          <p className="text-gray-500">
            No notebooks yet. Create one to get started!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {notebooks.map((notebook) => (
              <div
                key={notebook.id}
                className="bg-white p-5 rounded-lg shadow-sm border hover:shadow-md transition"
              >
                <div className="flex items-start justify-between">
                  <a
                    href={`/notebooks/${notebook.id}`}
                    className="text-lg font-medium text-gray-900 hover:text-blue-600"
                  >
                    {notebook.title}
                  </a>
                  <button
                    onClick={() => deleteNotebook(notebook.id)}
                    className="text-gray-400 hover:text-red-500 text-sm"
                  >
                    Delete
                  </button>
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  {notebook._count.notes}{" "}
                  {notebook._count.notes === 1 ? "note" : "notes"}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
