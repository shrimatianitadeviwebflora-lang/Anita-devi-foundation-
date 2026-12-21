import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/btn inline-flex max-w-full items-center justify-center gap-2 whitespace-normal text-center leading-tight rounded-full font-semibold cursor-pointer transition-[background-color,color,border-color,transform] duration-300 ease-(--ease-expo) active:scale-[0.98] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand-action disabled:pointer-events-none disabled:opacity-60 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-brand-gradient text-brand-ink hover:bg-none hover:bg-brand-ink hover:text-brand",
        action: "bg-brand-action text-brand-action-foreground hover:bg-brand-ink",
        ink: "bg-brand-ink text-background hover:bg-foreground [&_.lucide]:text-brand",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border-2 border-foreground bg-background text-foreground hover:bg-foreground hover:text-background",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-mint [&_.lucide]:text-brand-action",
        ghost: "hover:bg-mint hover:text-brand-ink",
        link: "text-brand-action underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-12 px-5 py-2.5 text-[0.95rem] sm:px-6",
        sm: "min-h-10 px-4 py-2 text-sm",
        lg: "min-h-14 px-5 py-3 text-base sm:px-8",
        icon: "h-11 w-11 shrink-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
