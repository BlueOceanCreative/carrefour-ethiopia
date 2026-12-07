import * as Dialog from "@radix-ui/react-dialog";
import { ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { NavItem } from "./DesktopNav";

type Props = {
  items: NavItem[];
  pathname: string;
  openLabel: string;
  closeLabel: string;
  findStoreHref: string;
  findStoreLabel: string;
  languageLabel: string;
  enHref: string;
  amHref: string;
  enLabel: string;
  amLabel: string;
  currentLang: "en" | "am";
};

export function MobileMenu(props: Props) {
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<string | null>(null);

  useEffect(() => {
    const onResize = () => {
      if (window.matchMedia("(min-width: 1280px)").matches) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button type="button" className="inline-flex size-11 items-center justify-center rounded-md xl:hidden" aria-label={props.openLabel}>
          <Menu aria-hidden="true" />
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-brand-ink/40" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[420px] flex-col bg-white shadow-xl outline-none">
          <div className="flex items-center justify-between border-b border-brand-border px-5 py-4">
            <Dialog.Title className="text-base font-semibold">Carrefour Ethiopia</Dialog.Title>
            <Dialog.Description className="sr-only">{props.openLabel}</Dialog.Description>
            <Dialog.Close className="inline-flex size-11 items-center justify-center rounded-md" aria-label={props.closeLabel}>
              <X aria-hidden="true" />
            </Dialog.Close>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-4">
            <nav aria-label="Primary" className="flex flex-col">
              {props.items.map((item) => (
                <div key={item.href} className="border-b border-brand-border">
                  {item.children?.length ? (
                    <>
                      <button
                        type="button"
                        className="flex min-h-12 w-full items-center justify-between text-left text-lg font-medium"
                        aria-expanded={section === item.href}
                        onClick={() => setSection(section === item.href ? null : item.href)}
                      >
                        {item.label}
                        <ChevronDown aria-hidden="true" className={section === item.href ? "rotate-180" : ""} size={18} />
                      </button>
                      {section === item.href ? (
                        <div className="flex flex-col pb-3 pl-3">
                          <a href={item.href} className="min-h-11 py-2 text-brand-body" onClick={() => setOpen(false)}>
                            {item.label}
                          </a>
                          {item.children.map((child) => (
                            <a key={child.href} href={child.href} className="min-h-11 py-2 text-brand-body" onClick={() => setOpen(false)}>
                              {child.label}
                            </a>
                          ))}
                        </div>
                      ) : null}
                    </>
                  ) : (
                    <a
                      href={item.href}
                      aria-current={props.pathname === item.href ? "page" : undefined}
                      className="flex min-h-12 items-center text-lg font-medium"
                      onClick={() => setOpen(false)}
                    >
                      {item.label}
                    </a>
                  )}
                </div>
              ))}
            </nav>
            <div className="mt-6 flex items-center gap-3 text-sm font-semibold" aria-label={props.languageLabel}>
              <a href={props.enHref} hrefLang="en" aria-current={props.currentLang === "en" ? "true" : undefined} className="min-h-11 px-2 leading-[44px]">
                {props.enLabel}
              </a>
              <span aria-hidden="true">/</span>
              <a href={props.amHref} hrefLang="am" lang="am" aria-current={props.currentLang === "am" ? "true" : undefined} className="min-h-11 px-2 leading-[44px]">
                {props.amLabel}
              </a>
            </div>
          </div>
          <div className="border-t border-brand-border p-5">
            <a className="btn btn-primary w-full" href={props.findStoreHref} onClick={() => setOpen(false)}>
              {props.findStoreLabel}
            </a>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
