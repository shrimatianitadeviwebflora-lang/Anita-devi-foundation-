import { useRef, useState, type ReactNode } from "react";
import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Choice = { id: string; title: string; icon?: LucideIcon };

type DonationSelectProps<T extends Choice> = {
  id: string;
  label: string;
  value: string;
  options: readonly T[];
  onSelect: (item: T) => void;
  children?: ReactNode;
};

export function DonationSelect<T extends Choice>({
  id,
  label,
  value,
  options,
  onSelect,
  children,
}: DonationSelectProps<T>) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [boundary, setBoundary] = useState<HTMLElement | null>(null);
  return (
    <Select.Root
      onOpenChange={(open) => {
        if (!open) return;
        const form = trigger.current?.form;
        // Keep the footer clear. In landscape the entire sheet scrolls together.
        setBoundary(form && !form.closest("[data-compact]") ? form : null);
      }}
      value={value}
      onValueChange={(next) => {
        const item = options.find((option) => option.id === next);
        if (item) onSelect(item);
      }}
    >
      <Select.Trigger
        ref={trigger}
        id={id}
        className={cn(
          "group/picker flex min-h-12 w-full cursor-pointer items-center gap-2.5 border border-brand-ink/20 bg-background text-left text-brand-ink transition-colors hover:border-brand-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-action data-[state=open]:border-brand-action data-[state=open]:ring-2 data-[state=open]:ring-brand-action/15",
          children ? "rounded-[1rem] p-2.5" : "mt-1 rounded-[.75rem] py-2 pr-2.5 pl-3.5 text-base",
        )}
      >
        {children ?? <Select.Value />}
        <Select.Icon asChild>
          <span className="ml-auto grid size-7 shrink-0 place-items-center rounded-full bg-mint text-brand-action group-data-[state=open]/picker:bg-brand-action group-data-[state=open]/picker:text-white">
            <ChevronDown
              aria-hidden
              className="size-4 motion-safe:transition-transform group-data-[state=open]/picker:rotate-180"
            />
          </span>
        </Select.Icon>
      </Select.Trigger>
      {/* The sheet clips its scroll region. Place the menu above it and let
          the available viewport space determine the side and scroll height. */}
      <Select.Portal>
        <Select.Content
          aria-label={label}
          position="popper"
          align="start"
          sideOffset={6}
          collisionBoundary={boundary ?? []}
          collisionPadding={boundary ? 2 : 8}
          className="z-[80] max-h-(--radix-select-content-available-height) w-(--radix-select-trigger-width) overflow-hidden rounded-[1rem] border border-brand-ink/15 bg-background text-brand-ink shadow-lg shadow-brand-ink/15"
        >
          <Select.ScrollUpButton className="grid h-6 place-items-center text-brand-action">
            <ChevronUp aria-hidden className="size-4" />
          </Select.ScrollUpButton>
          <Select.Viewport className="overscroll-contain p-1.5">
            {options.map(({ id: key, title, icon: Icon }) => (
              <Select.Item
                key={key}
                value={key}
                textValue={title}
                className={cn(
                  "group/option flex cursor-pointer touch-manipulation items-center gap-2.5 rounded-[.6875rem] px-2.5 py-1.5 text-[.9375rem] leading-snug font-semibold select-none outline-none data-highlighted:bg-secondary data-[state=checked]:bg-mint data-[state=checked]:text-brand-action focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-action",
                  Icon ? "min-h-[2.875rem] [@media(max-height:672px)]:min-h-11" : "min-h-12",
                )}
              >
                {Icon && (
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-brand-action group-data-[state=checked]/option:bg-background">
                    <Icon aria-hidden className="size-[1.125rem]" />
                  </span>
                )}
                <Select.ItemText>{title}</Select.ItemText>
                <Select.ItemIndicator className="ml-auto grid size-5 shrink-0 place-items-center rounded-full bg-brand-action text-white">
                  <Check aria-hidden className="size-3.5" strokeWidth={3} />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
          <Select.ScrollDownButton className="grid h-6 place-items-center text-brand-action">
            <ChevronDown aria-hidden className="size-4" />
          </Select.ScrollDownButton>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
