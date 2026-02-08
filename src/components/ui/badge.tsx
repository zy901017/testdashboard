import * as React from "react";
import { cn } from "@/lib/cn";
type Variant = "default" | "secondary" | "outline" | "destructive";
const variantCls: Record<Variant, string> = {
  default: "bg-black text-white",
  secondary: "bg-[rgb(var(--muted))] text-black",
  outline: "border bg-white text-black",
  destructive: "bg-red-600 text-white",
};
export function Badge({
  className, variant="secondary", ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  return <span className={cn("inline-flex items-center rounded-full px-2 py-1 text-xs", variantCls[variant], className)} {...props} />;
}
