import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center border px-2 py-0.5 text-xs font-medium transition-colors focus:outline-none",
  {
    variants: {
      variant: {
        default:
          "border-primary/50 bg-primary/10 text-primary",
        secondary:
          "border-secondary/50 bg-secondary/10 text-secondary",
        destructive:
          "border-destructive/50 bg-destructive/10 text-destructive",
        outline: "border-muted text-muted-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, children, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      <span className="opacity-60">[</span>
      {children}
      <span className="opacity-60">]</span>
    </div>
  )
}

export { Badge, badgeVariants }
