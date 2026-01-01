"use client";

import { useEffect, useState } from "react";
import { Board } from "@/components/board/board";
import { LabelFilter } from "@/components/board/label-filter";
import { CreateBoardDialog } from "@/components/dialogs/create-board-dialog";
import { EditCardDialog } from "@/components/dialogs/edit-card-dialog";
import { EditColumnDialog } from "@/components/dialogs/edit-column-dialog";
import { ManageLabelsDialog } from "@/components/dialogs/manage-labels-dialog";
import { ShareLink } from "@/components/shared/share-link";
import { Toast } from "@/components/shared/toast";
import { useBoard } from "@/hooks/use-board";
import { useSSE } from "@/hooks/use-sse";
import { useBoardStore } from "@/store/board-store";
import { useUIStore } from "@/store/ui-store";
import { useAuthStore } from "@/store/auth-store";
import { addRecentBoard } from "@/lib/recent-boards";
import { Button } from "@/components/ui/button";
import { Tag, Lock, Unlock, Home } from "lucide-react";
import { isBoardOwner, getBoardPassword } from "@/lib/board-passwords";
import { setBoardLockState } from "@/lib/api";
import Link from "next/link";

interface BoardPageProps {
  params: {
    shareToken: string;
  };
}

export default function BoardPage({ params }: BoardPageProps) {
  const { shareToken } = params;
  const { loadBoard } = useBoard();
  const { board, isLoading, error, reset, updateBoard } = useBoardStore();
  const { openManageLabelsDialog } = useUIStore();
  const { checkAuth } = useAuthStore();
  const [isTogglingLock, setIsTogglingLock] = useState(false);

  // Check if user is the board owner
  const isOwner = board ? isBoardOwner(board.share_token) : false;

  // Initialize authentication state on mount
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Establish SSE connection
  useSSE(shareToken);

  // Handle lock/unlock toggle
  const handleToggleLock = async () => {
    if (!board || !isOwner) return;

    const password = getBoardPassword(board.share_token);
    if (!password) {
      console.error("No password found for board");
      return;
    }

    setIsTogglingLock(true);
    try {
      const updatedBoard = await setBoardLockState(
        board.share_token,
        password,
        !board.is_locked
      );
      updateBoard(updatedBoard);
    } catch (error) {
      console.error("Failed to toggle lock state:", error);
    } finally {
      setIsTogglingLock(false);
    }
  };

  // Reset store and load board data when shareToken changes
  useEffect(() => {
    reset();
    loadBoard(shareToken);
  }, [shareToken, loadBoard, reset]);

  // Save board to recent boards when successfully loaded
  useEffect(() => {
    if (board && shareToken && board.title) {
      addRecentBoard({
        shareToken,
        name: board.title,
      });
    }
  }, [board, shareToken]);

  // Show loader while loading or if we haven't loaded successfully yet
  if (isLoading || (!board && !error)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center border border-primary/30 p-8 bg-card">
          <div className="text-primary text-2xl mb-4 terminal-spinner"></div>
          <p className="text-muted-foreground">
            <span className="text-primary">&gt;</span> loading board...
          </p>
        </div>
      </div>
    );
  }

  // Only show "Board Not Found" if there's an error or no board after loading
  if (error || !board) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center max-w-md border border-destructive/50 p-8 bg-card">
          <pre className="text-destructive text-sm mb-4">
{`╔═══════════════════════════╗
║     ERROR: 404            ║
║     Board Not Found       ║
╚═══════════════════════════╝`}
          </pre>
          <p className="text-muted-foreground mb-6 text-sm">
            {error || "The requested board does not exist in the database."}
          </p>
          <Link href="/">
            <Button>
              <Home className="h-4 w-4 mr-2" />
              &gt; return_home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col h-screen bg-background">
        {/* Header */}
        <header className="bg-card border-b border-primary/30 px-4 md:px-6 py-2 md:py-3">
          <div className="flex flex-col gap-3 max-w-[2000px] mx-auto">
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0 flex items-center gap-3">
                <Link href="/" className="text-muted-foreground hover:text-primary transition-colors">
                  <Home className="h-4 w-4" />
                </Link>
                <span className="text-muted-foreground">/</span>
                <h1 className="text-sm md:text-base text-primary truncate">
                  <span className="text-muted-foreground">$</span> {board?.title}
                </h1>
                <code className="text-xs text-muted-foreground bg-muted px-2 py-0.5 hidden md:inline">
                  {shareToken}
                </code>
              </div>
              <div className="flex items-center gap-2">
                {isOwner && (
                  <Button
                    variant={board.is_locked ? "default" : "outline"}
                    size="sm"
                    onClick={handleToggleLock}
                    disabled={isTogglingLock}
                    title={board.is_locked ? "Unlock board" : "Lock board"}
                  >
                    {board.is_locked ? (
                      <Lock className="h-4 w-4" />
                    ) : (
                      <Unlock className="h-4 w-4" />
                    )}
                    <span className="hidden sm:inline">
                      {board.is_locked ? "[LOCKED]" : "[UNLOCKED]"}
                    </span>
                  </Button>
                )}
                {!isOwner && board.is_locked && (
                  <div className="flex items-center gap-2 text-xs text-secondary px-2 py-1 border border-secondary/30">
                    <Lock className="h-3 w-3" />
                    <span className="hidden sm:inline">[READ_ONLY]</span>
                  </div>
                )}
                {board.is_locked && !isOwner ? (
                  <div
                    className="flex items-center gap-2 text-xs text-muted-foreground px-2 py-1 border border-muted opacity-50 cursor-not-allowed"
                    title="Board is locked - only the owner can manage labels"
                  >
                    <Tag className="h-3 w-3" />
                    <span className="hidden sm:inline">labels</span>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={openManageLabelsDialog}
                    title="Manage board labels"
                  >
                    <Tag className="h-4 w-4" />
                    <span className="hidden sm:inline">labels</span>
                  </Button>
                )}
                <div className="w-auto md:w-80 flex-shrink-0">
                  <ShareLink
                    shareToken={shareToken}
                    isLocked={board.is_locked}
                  />
                </div>
              </div>
            </div>

            {/* Label Filter */}
            <div className="flex items-center border-t border-primary/10 pt-2">
              <LabelFilter />
            </div>
          </div>
        </header>

        {/* Board Content */}
        <div className="flex-1 overflow-hidden">
          <Board />
        </div>
      </div>

      {/* Dialogs */}
      <CreateBoardDialog />
      <EditCardDialog />
      <EditColumnDialog />
      <ManageLabelsDialog />
      <Toast />
    </>
  );
}
