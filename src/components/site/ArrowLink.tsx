import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function ArrowIcon({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("relative inline-flex size-5 overflow-hidden", className)}>
      <ArrowUpRight className="absolute inset-0 size-5 transition-transform duration-500 ease-(--ease-expo) group-hover:translate-x-5 group-hover:-translate-y-5 group-hover/btn:translate-x-5 group-hover/btn:-translate-y-5" />
      <ArrowUpRight className="absolute inset-0 size-5 -translate-x-5 translate-y-5 transition-transform duration-500 ease-(--ease-expo) group-hover:translate-x-0 group-hover:translate-y-0 group-hover/btn:translate-x-0 group-hover/btn:translate-y-0" />
    </span>
  );
}
