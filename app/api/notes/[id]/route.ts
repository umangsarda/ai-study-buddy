import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// GET /api/notes/[id] — get a single note
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const note = await prisma.note.findFirst({
    where: { id },
    include: {
      notebook: { select: { userId: true, title: true } },
      flashcards: true,
    },
  });

  if (!note || note.notebook.userId !== userId) {
    return NextResponse.json({ error: "Note not found" }, { status: 404 });
  }

  return NextResponse.json(note);
}

// PUT /api/notes/[id] — update a note
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const note = await prisma.note.findFirst({
    where: { id },
    include: { notebook: { select: { userId: true } } },
  });

  if (!note || note.notebook.userId !== userId) {
    return NextResponse.json({ error: "Note not found" }, { status: 404 });
  }

  const { title, content } = await request.json();

  const updated = await prisma.note.update({
    where: { id },
    data: {
      ...(title && { title: title.trim() }),
      ...(content && { content: content.trim() }),
    },
  });

  return NextResponse.json(updated);
}

// DELETE /api/notes/[id] — delete a note
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const note = await prisma.note.findFirst({
    where: { id },
    include: { notebook: { select: { userId: true } } },
  });

  if (!note || note.notebook.userId !== userId) {
    return NextResponse.json({ error: "Note not found" }, { status: 404 });
  }

  await prisma.note.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
