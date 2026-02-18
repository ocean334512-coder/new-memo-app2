import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });
  }

  const { id } = await params;

  const memo = await prisma.memo.findFirst({
    where: { id, userId: session.user.id },
  });

  if (!memo) {
    return NextResponse.json(
      { error: "메모를 찾을 수 없습니다." },
      { status: 404 }
    );
  }

  return NextResponse.json(memo);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });
  }

  const { id } = await params;
  const { title, content } = await request.json();

  const existing = await prisma.memo.findFirst({
    where: { id, userId: session.user.id },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "메모를 찾을 수 없습니다." },
      { status: 404 }
    );
  }

  const memo = await prisma.memo.update({
    where: { id },
    data: { title, content },
  });

  return NextResponse.json(memo);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "인증이 필요합니다." }, { status: 401 });
  }

  const { id } = await params;

  const existing = await prisma.memo.findFirst({
    where: { id, userId: session.user.id },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "메모를 찾을 수 없습니다." },
      { status: 404 }
    );
  }

  await prisma.memo.delete({ where: { id } });

  return NextResponse.json({ message: "메모가 삭제되었습니다." });
}
