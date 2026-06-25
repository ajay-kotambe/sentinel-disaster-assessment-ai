import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded font-mono text-xs tracking-widest transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sentinel-accent disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-sentinel-accent text-sentinel-bg hover:bg-sentinel-accentDim",
        outline:
          "border border-sentinel-border text-sentinel-muted hover:border-sentinel-accent/40 hover:text-sentinel-accent",
        ghost:
          "text-sentinel-muted hover:text-sentinel-accent",
        danger:
          "bg-sentinel-danger/10 border border-sentinel-danger/30 text-sentinel-danger hover:bg-sentinel-danger/20",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 px-3 py-1",
        lg: "h-12 px-8 py-3 text-sm",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
