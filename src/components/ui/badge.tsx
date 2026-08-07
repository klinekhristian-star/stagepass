import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-border bg-bg-subtle text-fg-muted",
        live: "border-live/40 bg-live/15 text-live",
        primary: "border-transparent bg-primary text-primary-fg",
        outline: "border-border-strong bg-transparent text-fg",
        success: "border-success/30 bg-success/10 text-success",
        muted: "border-transparent bg-bg-muted text-fg-subtle",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof badgeVariants>) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
