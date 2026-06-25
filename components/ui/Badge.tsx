import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded border font-mono text-xs transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-sentinel-accent/30 bg-sentinel-accent/10 text-sentinel-accent",
        danger:
          "border-sentinel-danger/30 bg-sentinel-danger/10 text-sentinel-danger",
        warning:
          "border-yellow-500/30 bg-yellow-500/10 text-yellow-400",
        muted:
          "border-sentinel-border bg-sentinel-panel text-sentinel-muted",
      },
      size: {
        default: "px-2.5 py-0.5",
        sm: "px-1.5 py-0.5 text-[10px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, ...props }: BadgeProps) {
  return (
    <div
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
