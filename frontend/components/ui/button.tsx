import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // 主 CTA：墨色/墨绿胶囊
        cta: "bg-cta text-white hover:bg-magenta shadow-glow",
        outline:
          "border border-border bg-transparent text-fg hover:bg-elevated",
        ghost: "text-fg-muted hover:bg-elevated hover:text-fg",
        gold: "bg-transparent text-accent hover:bg-elevated",
      },
      size: {
        sm: "h-8 px-3 rounded-pill",
        md: "h-10 px-5 rounded-pill",
        icon: "h-10 w-10 rounded-pill",
      },
    },
    defaultVariants: {
      variant: "cta",
      size: "md",
    },
  },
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
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
