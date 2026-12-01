"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "@phosphor-icons/react";

/**
 * Accessible modal built on the native <dialog> element: focus is trapped, Escape closes,
 * and the page behind is inert.
 */
export function Modal({
  open,
  onClose,
  title,
  children,
  size = "md",
  labelledBy,
  hideTitle,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg";
  labelledBy?: string;
  hideTitle?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && d.open) {
      d.close();
    }
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const width = size === "sm" ? "max-w-md" : size === "lg" ? "max-w-2xl" : "max-w-lg";
  const titleId = labelledBy ?? `modal-${title.replace(/\W+/g, "-").toLowerCase()}`;

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={`m-auto w-[calc(100%-2rem)] ${width} max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl bg-white p-0 text-ink-900 shadow-lift backdrop:bg-ink-900/60 backdrop:backdrop-blur-[2px] open:animate-slide-up`}
    >
      <div className="relative p-5 sm:p-7">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 grid size-11 place-items-center rounded-full text-ink-600 hover:bg-paper hover:text-ink-900"
          aria-label="Close"
        >
          <X className="size-5" aria-hidden />
        </button>
        <h2 id={titleId} className={hideTitle ? "sr-only" : "pr-10 text-2xl"}>
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}
