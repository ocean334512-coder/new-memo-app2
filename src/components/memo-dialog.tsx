"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Memo {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

interface MemoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  memo: Memo | null;
  onSave: (title: string, content: string, id?: string) => void;
  isLoading: boolean;
}

export function MemoDialog({
  open,
  onOpenChange,
  memo,
  onSave,
  isLoading,
}: MemoDialogProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    if (memo) {
      setTitle(memo.title);
      setContent(memo.content);
    } else {
      setTitle("");
      setContent("");
    }
  }, [memo, open]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave(title, content, memo?.id);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {memo ? "메모 수정" : "새 메모 작성"}
            </DialogTitle>
            <DialogDescription>
              {memo
                ? "메모 내용을 수정하세요."
                : "새로운 메모를 작성하세요."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="memo-title">제목</Label>
              <Input
                id="memo-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="메모 제목을 입력하세요"
                required
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="memo-content">내용</Label>
              <Textarea
                id="memo-content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="메모 내용을 입력하세요..."
                rows={8}
                disabled={isLoading}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              취소
            </Button>
            <Button type="submit" disabled={isLoading || !title.trim()}>
              {isLoading ? "저장 중..." : memo ? "수정" : "저장"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
