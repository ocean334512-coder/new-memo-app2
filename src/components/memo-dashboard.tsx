"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MemoCard } from "@/components/memo-card";
import { MemoDialog } from "@/components/memo-dialog";
import { Header } from "@/components/header";
import { toast } from "sonner";
import { Plus, Search, StickyNote, Loader2 } from "lucide-react";

interface Memo {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export function MemoDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [memos, setMemos] = useState<Memo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMemo, setEditingMemo] = useState<Memo | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchMemos = useCallback(async () => {
    try {
      const res = await fetch("/api/memos");
      if (res.ok) {
        const data = await res.json();
        setMemos(data);
      }
    } catch {
      toast.error("메모를 불러오는 데 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
    if (status === "authenticated") {
      fetchMemos();
    }
  }, [status, router, fetchMemos]);

  async function handleSave(title: string, content: string, id?: string) {
    setIsSaving(true);
    try {
      const url = id ? `/api/memos/${id}` : "/api/memos";
      const method = id ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });

      if (res.ok) {
        toast.success(id ? "메모가 수정되었습니다." : "메모가 생성되었습니다.");
        setDialogOpen(false);
        setEditingMemo(null);
        fetchMemos();
      } else {
        const data = await res.json();
        toast.error(data.error || "오류가 발생했습니다.");
      }
    } catch {
      toast.error("저장 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("이 메모를 삭제하시겠습니까?")) return;

    try {
      const res = await fetch(`/api/memos/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("메모가 삭제되었습니다.");
        fetchMemos();
      } else {
        toast.error("삭제 중 오류가 발생했습니다.");
      }
    } catch {
      toast.error("삭제 중 오류가 발생했습니다.");
    }
  }

  function handleEdit(memo: Memo) {
    setEditingMemo(memo);
    setDialogOpen(true);
  }

  function handleNewMemo() {
    setEditingMemo(null);
    setDialogOpen(true);
  }

  const filteredMemos = memos.filter(
    (memo) =>
      memo.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      memo.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (status === "loading" || (status === "authenticated" && isLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="메모 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button onClick={handleNewMemo} className="gap-2 shrink-0">
            <Plus className="w-4 h-4" />
            새 메모
          </Button>
        </div>

        {filteredMemos.length === 0 ? (
          <div className="text-center py-20">
            <StickyNote className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">
              {searchQuery ? "검색 결과가 없습니다" : "메모가 없습니다"}
            </h2>
            <p className="text-muted-foreground mb-6">
              {searchQuery
                ? "다른 검색어로 시도해보세요."
                : "새 메모를 작성하여 시작하세요!"}
            </p>
            {!searchQuery && (
              <Button onClick={handleNewMemo} className="gap-2">
                <Plus className="w-4 h-4" />
                첫 메모 작성하기
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMemos.map((memo) => (
              <MemoCard
                key={memo.id}
                memo={memo}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </main>

      <MemoDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        memo={editingMemo}
        onSave={handleSave}
        isLoading={isSaving}
      />
    </div>
  );
}
