import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// GET /api/notebooks/[id]/notes — list all notes in a notebook
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const notebook = await prisma.notebook.findFirst({
    where: { id, userId },
  });

  if (!notebook) {
    return NextResponse.json({ error: "Notebook not found" }, { status: 404 });
  }

  const notes = await prisma.note.findMany({
    where: { notebookId: id },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      content: true,
      summary: true,
      keyPoints: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { flashcards: true } },
    },
  });

  return NextResponse.json(notes);
}

// POST /api/notebooks/[id]/notes — create a note in a notebook
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const notebook = await prisma.notebook.findFirst({
    where: { id, userId },
  });

  if (!notebook) {
    return NextResponse.json({ error: "Notebook not found" }, { status: 404 });
  }

  const { title, content } = await request.json();

  if (!title || !content) {
    return NextResponse.json(
      { error: "Title and content are required" },
      { status: 400 },
    );
  }

  const note = await prisma.note.create({
    data: {
      title: title.trim(),
      content: content.trim(),
      notebookId: id,
    },
  });

  return NextResponse.json(note, { status: 201 });
}
