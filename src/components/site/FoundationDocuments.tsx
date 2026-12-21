import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Building2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileCheck2,
  Landmark,
  LoaderCircle,
  Minus,
  Plus,
  X,
  ArrowUpRight,
} from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTitle,
} from "@/components/ui/dialog";
import { Content, Description } from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import { foundationDocuments, type FoundationDocument } from "@/content/documents";
import { useI18n } from "@/lib/i18n";

export function FoundationDocuments() {
  const { isHindi: hi } = useI18n();
  const groups = foundationDocuments(hi);
  return (
    <section
      id="foundation-documents"
      aria-label={hi ? "फाउंडेशन के दस्तावेज़" : "Foundation documents"}
      className="border-b border-brand/20 surface-mint-sweep text-brand-ink"
    >
      <div className="container-site py-9 sm:py-14 lg:py-16">
        <div className="grid items-start gap-9 lg:grid-cols-2 lg:gap-8">
          {groups.map((group) => {
            const Icon = group.id === "tax" ? FileCheck2 : Landmark;
            return (
              <section key={group.id} aria-labelledby={group.id + "-heading"}>
                <div className="mb-4 flex items-center gap-2 min-[360px]:gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-ink text-brand">
                    <Icon size={22} aria-hidden />
                  </span>
                  <h2
                    id={group.id + "-heading"}
                    className="flex-1 font-display text-xl min-[360px]:text-[1.35rem] leading-tight font-extrabold tracking-tight text-balance sm:text-2xl"
                  >
                    {group.title}
                  </h2>
                  <span className="rounded-full bg-mint px-2 min-[360px]:px-2.5 py-1.5 text-xs font-bold text-brand-action">
                    {group.documents.length} {hi ? "दस्तावेज़" : "documents"}
                  </span>
                </div>
                <ul className="divide-y divide-brand/15 rounded-3xl border border-brand/30 card-emerald-frost shadow-[0_14px_34px_-16px_oklch(0.45_0.13_150/0.22)]">
                  {group.documents.map((doc) => (
                    <li key={doc.slug} className="p-5 sm:p-6">
                      <h3 className="font-display text-xl leading-tight font-extrabold tracking-tight text-balance sm:text-[1.375rem]">
                        {doc.title}
                      </h3>
                      <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted-foreground">
                        {doc.description}
                      </p>
                      <p className="mt-2 text-sm font-semibold break-all tabular-nums">
                        {doc.reference}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.8125rem] text-muted-foreground">
                        {doc.date && (
                          <span className="flex items-center gap-1.5">
                            <CalendarDays size={16} aria-hidden />
                            {doc.date}
                          </span>
                        )}
                        <span className="flex items-center gap-1.5">
                          <Building2 size={16} aria-hidden />
                          {doc.authority}
                        </span>
                      </div>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-4 min-h-11 border border-brand-action px-5 text-brand-action hover:bg-brand-ink hover:text-background"
                            aria-label={hi ? doc.title + " देखें" : "View " + doc.title}
                          >
                            <Eye aria-hidden />
                            {hi ? "देखें" : "View"}
                          </Button>
                        </DialogTrigger>
                        <DialogPortal>
                          <DialogOverlay className="z-[80] bg-brand-ink/70 print:hidden" />
                          <Content className="document-viewer fixed z-[81] grid grid-cols-1 grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden rounded-2xl bg-background text-brand-ink shadow-2xl outline-none print:hidden">
                            <DocumentReader doc={doc} hi={hi} />
                          </Content>
                        </DialogPortal>
                      </Dialog>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-brand/30 card-mint-elevated p-6 shadow-[0_12px_28px_-14px_oklch(0.45_0.14_150/0.22)] sm:p-8">
          <div>
            <h2 className="font-display text-xl font-extrabold">
              {hi ? "दस्तावेज़ों से जुड़ा कोई सवाल है?" : "Questions about these documents?"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {hi
                ? "रिपोर्ट या किसी अन्य रिकॉर्ड के लिए हमारी टीम से संपर्क करें।"
                : "Contact the foundation for annual reports or other records."}
            </p>
          </div>
          <Button asChild variant="ink">
            <Link to="/contact-us">
              {hi ? "संपर्क करें" : "Contact the foundation"}
              <ArrowUpRight aria-hidden />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

function DocumentReader({ doc, hi }: { doc: FoundationDocument; hi: boolean }) {
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [attempt, setAttempt] = useState(0);
  const label = hi ? `पृष्ठ ${page} / ${doc.pages}` : `Page ${page} of ${doc.pages}`;
  return (
    <>
      <div className="flex items-center justify-between gap-2 border-b px-3 py-2 sm:px-5 sm:py-3">
        <div>
          <DialogTitle className="text-base leading-tight font-extrabold text-balance sm:text-xl">
            {doc.title}
          </DialogTitle>
          <Description className="mt-1 text-xs break-all text-muted-foreground">
            {doc.reference}
          </Description>
        </div>
        <DialogClose asChild>
          <Button variant="secondary" size="icon" aria-label={hi ? "बंद करें" : "Close document"}>
            <X aria-hidden />
          </Button>
        </DialogClose>
      </div>
      <div
        key={page}
        tabIndex={0}
        role="region"
        aria-label={label}
        className="flex flex-col overflow-auto overscroll-contain bg-secondary p-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-action sm:p-4"
      >
        <DocumentPage
          key={attempt}
          slug={doc.slug}
          page={page}
          title={doc.title}
          hi={hi}
          zoom={zoom}
          retry={() => setAttempt((a) => a + 1)}
        />
      </div>
      <div className="flex items-center justify-evenly gap-0.5 border-t p-1.5 sm:gap-3 sm:p-3">
        <Button
          size="icon"
          variant="ghost"
          aria-label={hi ? "पिछला पृष्ठ" : "Previous page"}
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        >
          <ChevronLeft aria-hidden />
        </Button>
        <span
          aria-live="polite"
          aria-atomic="true"
          className="text-center text-xs font-semibold whitespace-nowrap tabular-nums sm:text-sm"
        >
          <span className="max-[361px]:sr-only">{label}</span>
          <span aria-hidden className="min-[361px]:hidden">
            {page} / {doc.pages}
          </span>
        </span>
        <Button
          size="icon"
          variant="ghost"
          aria-label={hi ? "अगला पृष्ठ" : "Next page"}
          disabled={page === doc.pages}
          onClick={() => setPage(page + 1)}
        >
          <ChevronRight aria-hidden />
        </Button>
        <span className="h-6 border-l" aria-hidden />
        <Button
          size="icon"
          variant="ghost"
          aria-label={hi ? "छोटा करें" : "Zoom out"}
          disabled={zoom === 100}
          onClick={() => setZoom(zoom - 50)}
        >
          <Minus aria-hidden />
        </Button>
        <button
          type="button"
          className="min-h-11 min-w-11 cursor-pointer rounded-md text-xs font-bold tabular-nums focus-visible:outline-2 sm:text-sm"
          aria-label={hi ? "मूल आकार" : "Reset zoom"}
          onClick={() => setZoom(100)}
        >
          {zoom}%
        </button>
        <Button
          size="icon"
          variant="ghost"
          aria-label={hi ? "बड़ा करें" : "Zoom in"}
          disabled={zoom === 300}
          onClick={() => setZoom(zoom + 50)}
        >
          <Plus aria-hidden />
        </Button>
      </div>
    </>
  );
}

function DocumentPage({
  slug,
  page,
  title,
  hi,
  zoom,
  retry,
}: {
  slug: string;
  page: number;
  title: string;
  hi: boolean;
  zoom: number;
  retry: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  useEffect(() => {
    const controller = new AbortController();
    let observer: ResizeObserver | undefined;
    async function draw() {
      // Skip a stale request if this page was immediately unmounted.
      await Promise.resolve();
      if (controller.signal.aborted) return;
      const response = await fetch(`/api/documents/${slug}/${page}`, {
        method: "POST",
        headers: { "x-document-viewer": "1" },
        cache: "no-store",
        signal: controller.signal,
      });
      if (!response.ok || response.headers.get("content-type") !== "image/webp")
        throw Error("Preview unavailable");
      const url = URL.createObjectURL(await response.blob());
      try {
        const image = new Image();
        image.src = url;
        await image.decode();
        const target = canvas.current;
        if (!target || controller.signal.aborted) return;
        const context = target.getContext("2d");
        if (!context) throw Error("Canvas unavailable");
        const paint = () => {
          const width = Math.min(
            image.naturalWidth,
            Math.round(target.getBoundingClientRect().width * window.devicePixelRatio),
          );
          if (!width || controller.signal.aborted) return;
          target.width = width;
          target.height = Math.round((width * image.naturalHeight) / image.naturalWidth);
          context.imageSmoothingQuality = "high";
          context.drawImage(image, 0, 0, width, target.height);
        };
        if ("ResizeObserver" in window) {
          observer = new ResizeObserver(paint);
          observer.observe(target);
        } else {
          target.width = image.naturalWidth;
          target.height = image.naturalHeight;
          context.drawImage(image, 0, 0);
        }
        setStatus("ready");
      } finally {
        URL.revokeObjectURL(url);
      }
    }
    draw().catch(() => {
      if (!controller.signal.aborted) setStatus("error");
    });
    return () => {
      controller.abort();
      observer?.disconnect();
    };
  }, [slug, page]);
  return (
    <>
      {status === "loading" && (
        <div role="status" className="flex h-full items-center justify-center gap-2 text-sm">
          <LoaderCircle className="size-5 motion-safe:animate-spin" aria-hidden />
          {hi ? "दस्तावेज़ खुल रहा है…" : "Loading document…"}
        </div>
      )}
      {status === "error" && (
        <div
          role="alert"
          className="flex h-full flex-col items-center justify-center gap-4 text-center text-sm"
        >
          {hi ? "यह पृष्ठ नहीं खुल सका।" : "This page couldn’t load."}
          <Button onClick={retry}>{hi ? "फिर कोशिश करें" : "Try again"}</Button>
        </div>
      )}
      <canvas
        ref={canvas}
        role="img"
        aria-label={title + " · " + page}
        hidden={status !== "ready"}
        onContextMenu={(e) => e.preventDefault()}
        className="m-auto h-auto max-w-none shrink-0 bg-white shadow-sm select-none [-webkit-touch-callout:none]"
        style={{ width: zoom + "%" }}
      />
    </>
  );
}
