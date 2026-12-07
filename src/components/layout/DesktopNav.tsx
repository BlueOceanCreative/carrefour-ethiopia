import { ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

export type NavItem = {
  href: string;
  label: string;
  children?: { href: string; label: string }[];
};

type Props = {
  items: NavItem[];
  pathname: string;
};

function isCurrent(pathname: string, href: string) {
  const clean = href.split("#")[0];
  if (/\/(en|am)\/$/.test(clean)) return pathname === clean;
  return pathname.startsWith(clean);
}

export function DesktopNav({ items, pathname }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const rootRef = useRef<HTMLElement>(null);
  const baseId = useId();

  useEffect(() => {
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <nav ref={rootRef} className="hidden items-center gap-1 xl:flex" aria-label="Primary">
      {items.map((item) => {
        const current = isCurrent(pathname, item.href);
        if (!item.children?.length) {
          return (
            <a
              key={item.href}
              href={item.href}
              aria-current={current ? "page" : undefined}
              className={`rounded-md px-3 py-2 text-[15px] font-medium ${current ? "text-brand-blue" : "text-brand-ink hover:text-brand-blue"}`}
            >
              {item.label}
            </a>
          );
        }
        const expanded = open === item.href;
        const panelId = `${baseId}-${item.label}`;
        return (
          <div
            key={item.href}
            className="relative"
            onMouseEnter={() => setOpen(item.href)}
            onMouseLeave={() => setOpen(null)}
          >
            <button
              type="button"
              className={`inline-flex min-h-11 items-center gap-1 rounded-md px-3 text-[15px] font-medium ${current ? "text-brand-blue" : "text-brand-ink hover:text-brand-blue"}`}
              aria-expanded={expanded}
              aria-controls={panelId}
              onClick={() => setOpen(expanded ? null : item.href)}
            >
              {item.label}
              <ChevronDown aria-hidden="true" size={16} className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
            </button>
            <div
              id={panelId}
              className={`absolute left-0 top-full z-40 min-w-56 pt-2 ${expanded ? "block" : "hidden"}`}
            >
              <div className="rounded-xl border border-brand-border bg-white p-2 shadow-sm">
                {item.children.map((child) => (
                  <a key={child.href} href={child.href} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-brand-ink hover:bg-brand-soft hover:text-brand-blue">
                    {child.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </nav>
  );
}
