"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ShareLinkProps {
  shareToken: string;
  isLocked?: boolean;
}

export function ShareLink({ shareToken, isLocked = false }: ShareLinkProps) {
  const [copied, setCopied] = useState(false);
  const shareUrl = `${window.location.origin}/board/${shareToken}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  return (
    <div className="md:space-y-2">
      <Label htmlFor="share-link" className="hidden md:block text-primary text-xs">
        Share Link
      </Label>
      <div className="flex gap-2">
        <Input
          id="share-link"
          value={shareUrl}
          readOnly
          className="hidden md:flex flex-1 text-xs"
          onClick={(e) => e.currentTarget.select()}
        />
        <Button
          onClick={handleCopy}
          variant={copied ? "default" : "outline"}
          size="sm"
          className="text-xs"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3" />
              <span className="hidden sm:inline">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span className="hidden sm:inline">Copy</span>
            </>
          )}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground hidden md:block">
        {isLocked
          ? "Board is locked. Only the owner can make changes."
          : "Anyone with this link can view and edit this board."}
      </p>
    </div>
  );
}
