"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Pencil, Trash2 } from "lucide-react";
import type { Card as CardType } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useUIStore } from "@/store/ui-store";
import { useBoard } from "@/hooks/use-board";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";
import { AttachmentThumbnail } from "@/components/card/attachment-thumbnail";
import { useBoardStore } from "@/store/board-store";

interface CardProps {
  card: CardType;
  isReadOnly?: boolean;
}

export function Card({ card, isReadOnly = false }: CardProps) {
  const { deleteCard } = useBoard();
  const { openEditCardDialog } = useUIStore();
  const { board } = useBoardStore();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: {
      type: "card",
      item: card,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
    scale: isDragging ? 0.95 : 1,
  };

  const handleEdit = () => {
    openEditCardDialog(card.id);
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this card?")) {
      await deleteCard(card.id);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(!isReadOnly && attributes)}
      {...(!isReadOnly && listeners)}
      className={`group relative border border-primary/20 bg-muted/30 p-2.5 md:p-3 transition-all duration-200 hover:border-primary/50 hover:bg-muted/50 ${
        !isReadOnly ? "cursor-move" : "cursor-default"
      } ${isDragging ? "ring-1 ring-primary terminal-glow" : ""}`}
      onClick={!isReadOnly ? handleEdit : undefined}
    >
      <div className="flex items-start justify-between gap-1.5 md:gap-2">
        <h3 className="text-xs md:text-sm text-foreground flex-1 break-words">
          <span className="text-muted-foreground opacity-60">&gt;</span> {card.title}
        </h3>
        {!isReadOnly && (
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="icon"
              className="h-5 w-5"
              onClick={handleEdit}
            >
              <Pencil className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-5 w-5 text-destructive"
              onClick={handleDelete}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        )}
      </div>

      {card.description && (
        <div className="text-xs text-muted-foreground mt-2 pl-3 border-l border-primary/20">
          <MarkdownRenderer content={card.description} />
        </div>
      )}

      {card.labels && card.labels.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {card.labels.map((label) => (
            <span
              key={label.id}
              className="text-xs px-1.5 py-0.5 border"
              style={{
                backgroundColor: `${label.color}20`,
                borderColor: `${label.color}60`,
                color: label.color,
              }}
            >
              [{label.name}]
            </span>
          ))}
        </div>
      )}

      {card.attachments && card.attachments.length > 0 && (
        <AttachmentThumbnail
          cardId={card.id}
          attachments={card.attachments}
          shareToken={board?.share_token}
        />
      )}
    </div>
  );
}
