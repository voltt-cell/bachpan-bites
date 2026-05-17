"use client";
import * as React from "react";
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast";

type T = {
  id: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  variant?: "default" | "destructive" | "success";
};

const listeners: Array<(t: T) => void> = [];
let counter = 0;

export function toast(opts: Omit<T, "id">) {
  const t = { ...opts, id: String(++counter) };
  listeners.forEach((l) => l(t));
}

export function Toaster() {
  const [items, setItems] = React.useState<T[]>([]);
  React.useEffect(() => {
    const fn = (t: T) => {
      setItems((prev) => [...prev, t]);
      setTimeout(() => {
        setItems((prev) => prev.filter((i) => i.id !== t.id));
      }, 4000);
    };
    listeners.push(fn);
    return () => {
      const idx = listeners.indexOf(fn);
      if (idx >= 0) listeners.splice(idx, 1);
    };
  }, []);

  return (
    <ToastProvider>
      {items.map((t) => (
        <Toast key={t.id} variant={t.variant}>
          <div className="flex flex-col gap-0.5">
            {t.title ? <ToastTitle>{t.title}</ToastTitle> : null}
            {t.description ? (
              <ToastDescription>{t.description}</ToastDescription>
            ) : null}
          </div>
          <ToastClose />
        </Toast>
      ))}
      <ToastViewport />
    </ToastProvider>
  );
}
