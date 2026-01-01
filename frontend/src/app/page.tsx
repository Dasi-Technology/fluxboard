"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CreateBoardDialog } from "@/components/dialogs/create-board-dialog";
import { Toast } from "@/components/shared/toast";
import { useUIStore } from "@/store/ui-store";
import { useAuthStore } from "@/store/auth-store";
import {
  getRecentBoardsLimited,
  searchRecentBoards,
  type RecentBoard,
} from "@/lib/recent-boards";
import { Search, Github, LogIn, Terminal } from "lucide-react";
import { AuthDialog } from "@/components/auth/auth-dialog";
import { UserMenu } from "@/components/auth/user-menu";

export default function Home() {
  const { openCreateBoardDialog } = useUIStore();
  const { isAuthenticated, checkAuth } = useAuthStore();
  const [recentBoards, setRecentBoards] = useState<RecentBoard[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [mounted, setMounted] = useState(false);
  const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    setRecentBoards(getRecentBoardsLimited());
    checkAuth();
  }, [checkAuth]);

  // Handle search
  useEffect(() => {
    if (searchQuery.trim()) {
      setRecentBoards(searchRecentBoards(searchQuery));
    } else {
      setRecentBoards(getRecentBoardsLimited());
    }
  }, [searchQuery]);

  const formatRelativeTime = (visitedAt: string) => {
    const now = Date.now();
    const visitedTime = new Date(visitedAt).getTime();
    const diff = now - visitedTime;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return "now";
  };

  return (
    <>
      <main className="min-h-screen bg-background p-4 md:p-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header */}
          {mounted && (
            <div className="fixed top-4 right-4 z-50">
              {isAuthenticated ? (
                <UserMenu />
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAuthDialogOpen(true)}
                >
                  <LogIn className="h-4 w-4" />
                  <span>login</span>
                </Button>
              )}
            </div>
          )}

          {/* ASCII Art Header */}
          <div className="text-center pt-8 md:pt-16">
            <pre className="text-primary text-xs md:text-sm leading-tight inline-block text-left">
{`╔═══════════════════════════════════════════╗
║                                           ║
║   ███████╗██╗     ██╗   ██╗██╗  ██╗       ║
║   ██╔════╝██║     ██║   ██║╚██╗██╔╝       ║
║   █████╗  ██║     ██║   ██║ ╚███╔╝        ║
║   ██╔══╝  ██║     ██║   ██║ ██╔██╗        ║
║   ██║     ███████╗╚██████╔╝██╔╝ ██╗       ║
║   ╚═╝     ╚══════╝ ╚═════╝ ╚═╝  ╚═╝       ║
║              B O A R D                    ║
║                                           ║
╚═══════════════════════════════════════════╝`}
            </pre>
          </div>

          {/* Subtitle */}
          <div className="text-center space-y-4">
            <p className="text-muted-foreground">
              <span className="text-primary">&gt;</span> real-time collaborative kanban board
            </p>
            <p className="text-muted-foreground text-sm">
              <span className="opacity-50">//</span> collaborate in real-time • no sign-up required • share instantly
            </p>
          </div>

          {/* Main Action */}
          <div className="flex justify-center pt-4">
            <Button
              size="lg"
              onClick={openCreateBoardDialog}
              className="text-base px-8"
            >
              <Terminal className="h-4 w-4" />
              <span>&gt; create_new_board</span>
            </Button>
          </div>

          {/* Divider */}
          <div className="border-t border-primary/20 my-8" />

          {/* Recent Boards Section */}
          {mounted && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <h2 className="text-primary">
                  <span className="opacity-50">#</span> {searchQuery.trim() ? "search_results" : "recent_boards"}
                </h2>
                <div className="relative w-full sm:w-80">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="grep -i 'board_name'..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {recentBoards.length > 0 ? (
                <div className="border border-primary/30 divide-y divide-primary/20">
                  {recentBoards.map((board, index) => (
                    <Link
                      key={board.shareToken}
                      href={`/board/${board.shareToken}`}
                      className="flex items-center justify-between p-3 hover:bg-primary/5 transition-colors group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-muted-foreground text-sm w-6">
                          {String(index).padStart(2, "0")}
                        </span>
                        <span className="text-primary truncate group-hover:text-glow">
                          {board.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 flex-shrink-0">
                        <span className="text-muted-foreground text-xs">
                          {formatRelativeTime(board.visitedAt)}
                        </span>
                        <code className="text-xs text-muted-foreground bg-muted px-2 py-0.5">
                          {board.shareToken}
                        </code>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="border border-primary/20 p-8 text-center">
                  <p className="text-muted-foreground">
                    {searchQuery.trim() ? (
                      <>
                        <span className="text-destructive">ERROR:</span> no boards found matching "{searchQuery}"
                      </>
                    ) : (
                      <>
                        <span className="text-secondary">INFO:</span> no recent boards. run{" "}
                        <code className="text-primary">&gt; create_new_board</code> to get started.
                      </>
                    )}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="text-center pt-8 pb-4">
            <a
              href="https://github.com/Dasi-Technology/fluxboard"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <Github className="h-4 w-4" />
              <span>src: github.com/Dasi-Technology/fluxboard</span>
            </a>
          </div>

          {/* Version info */}
          <div className="text-center text-xs text-muted-foreground/50">
            <span>v1.0.0 • terminal_mode: enabled</span>
          </div>
        </div>
      </main>

      <CreateBoardDialog />
      <AuthDialog
        isOpen={isAuthDialogOpen}
        onClose={() => setIsAuthDialogOpen(false)}
      />
      <Toast />
    </>
  );
}
