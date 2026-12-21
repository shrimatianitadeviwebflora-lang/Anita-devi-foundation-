import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  intro,
  className,
  align = "left",
  id,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  className?: string;
  align?: "left" | "center";
  id?: string;
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && (
        <p
          data-reveal
          className={cn(
            "eyebrow mb-4 flex items-center gap-3 text-brand-action",
            align === "center" && "justify-center",
          )}
        >
          <span aria-hidden className="inline-block size-2 rounded-full bg-brand" />
          {eyebrow}
        </p>
      )}
      <h2 id={id} data-reveal className="text-h2 text-balance">
        {title}
      </h2>
      {intro && (
        <p
          data-reveal
          style={{ ["--reveal-delay" as string]: "80ms" }}
          className="mt-5 text-lg leading-relaxed text-muted-foreground text-pretty"
        >
          {intro}
        </p>
      )}
    </div>
  );
}
