import * as React from "react";
import { cn } from "@/lib/cn";
type Variant = "default" | "secondary" | "outline" | "destructive";
type Size = "sm" | "md";
const variantCls: Record<Variant, string> = {
  default: "bg-black text-white hover:opacity-90",
  secondary: "bg-[rgb(var(--muted))] text-black hover:opacity-90",
  outline: "border bg-white hover:bg-[rgb(var(--muted))]",
  destructive: "bg-red-600 text-white hover:opacity-90",
};
const sizeCls: Record<Size, string> = { sm: "h-9 px-3 text-sm", md: "h-10 px-4 text-sm" };
export function Button({
  className, variant="default", size="md", ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return (
    <button className={cn(
      "inline-flex items-center justify-center gap-2 rounded-full transition disabled:opacity-60",
      variantCls[variant], sizeCls[size], className
    )} {...props} />
  );
}
