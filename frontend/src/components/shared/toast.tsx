"use client";

import { useEffect } from "react";
import { X, AlertCircle, CheckCircle, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUIStore } from "@/store/ui-store";

export function Toast() {
  const { toast, hideToast } = useUIStore();

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        hideToast();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [toast, hideToast]);

  if (!toast) return null;

  const icons = {
    success: <CheckCircle className="h-4 w-4 text-primary" />,
    error: <AlertCircle className="h-4 w-4 text-destructive" />,
    info: <Info className="h-4 w-4 text-secondary" />,
  };

  const borderColors = {
    success: "border-primary/50",
    error: "border-destructive/50",
    info: "border-secondary/50",
  };

  const prefixes = {
    success: "OK:",
    error: "ERR:",
    info: "INFO:",
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-in slide-in-from-bottom-5">
      <div
        className={`flex items-center gap-3 p-3 border bg-card max-w-md ${
          borderColors[toast.type]
        }`}
      >
        {icons[toast.type]}
        <p className="flex-1 text-sm">
          <span className={toast.type === "error" ? "text-destructive" : toast.type === "success" ? "text-primary" : "text-secondary"}>
            {prefixes[toast.type]}
          </span>{" "}
          <span className="text-foreground">{toast.message}</span>
        </p>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={hideToast}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
