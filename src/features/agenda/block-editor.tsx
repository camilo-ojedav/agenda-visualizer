"use client";

import { useEffect, useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MapPin, Monitor, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  createBlockAction,
  deleteBlockAction,
  updateBlockAction,
} from "@/app/admin/actions";
import { formatLongDate } from "@/lib/time/week";

export type EditorBlock = {
  id?: string;
  blockDate: string;
  startTime: string;
  endTime: string;
  availableOnline: boolean;
  availablePresencial: boolean;
  title: string;
  note: string;
};

export function BlockEditor({
  value,
  onClose,
  onSaved,
}: {
  value: EditorBlock | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  return (
    <AnimatePresence>
      {value ? (
        <EditorDialog
          key={value.id ?? `${value.blockDate}-${value.startTime}`}
          value={value}
          onClose={onClose}
          onSaved={onSaved}
        />
      ) : null}
    </AnimatePresence>
  );
}

function EditorDialog({
  value,
  onClose,
  onSaved,
}: {
  value: EditorBlock;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<EditorBlock>(value);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const isEditing = Boolean(value.id);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function set<K extends keyof EditorBlock>(key: K, val: EditorBlock[K]) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  function submit() {
    setError(null);
    const payload = {
      blockDate: form.blockDate,
      startTime: form.startTime,
      endTime: form.endTime,
      availableOnline: form.availableOnline,
      availablePresencial: form.availablePresencial,
      title: form.title,
      note: form.note,
    };
    startTransition(async () => {
      const result = value.id
        ? await updateBlockAction(value.id, payload)
        : await createBlockAction(payload);
      if (result.ok) {
        onSaved();
        onClose();
      } else {
        setError(result.message);
      }
    });
  }

  function remove() {
    if (!value.id) return;
    startTransition(async () => {
      const result = await deleteBlockAction(value.id!);
      if (result.ok) {
        onSaved();
        onClose();
      } else {
        setError(result.message);
      }
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <motion.div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-md rounded-t-2xl border border-border bg-card p-5 shadow-xl sm:rounded-2xl"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
      >
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold">
              {isEditing ? "Editar bloque" : "Nuevo bloque"}
            </h2>
            <p className="text-xs capitalize text-muted-foreground">
              {formatLongDate(form.blockDate)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-lg p-1 text-muted-foreground hover:bg-card-muted"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Fecha">
              <input
                type="date"
                value={form.blockDate}
                onChange={(e) => set("blockDate", e.target.value)}
                className={inputClass}
              />
            </Field>
            <div />
            <Field label="Inicio">
              <input
                type="time"
                value={form.startTime}
                onChange={(e) => set("startTime", e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Término">
              <input
                type="time"
                value={form.endTime}
                onChange={(e) => set("endTime", e.target.value)}
                className={inputClass}
              />
            </Field>
          </div>

          <div className="flex flex-col gap-2 rounded-xl border border-border p-3">
            <ToggleRow
              icon={<Monitor className="h-4 w-4" aria-hidden />}
              label="Disponible online"
              checked={form.availableOnline}
              onChange={(v) => set("availableOnline", v)}
            />
            <ToggleRow
              icon={<MapPin className="h-4 w-4" aria-hidden />}
              label="Disponible presencial"
              checked={form.availablePresencial}
              onChange={(v) => set("availablePresencial", v)}
            />
            <p className="text-xs text-muted-foreground">
              Si dejas ambos en gris, el bloque se mostrará como{" "}
              <strong>Ocupado</strong>.
            </p>
          </div>

          <Field label="Título (privado, no se muestra en público)">
            <input
              type="text"
              value={form.title}
              maxLength={120}
              placeholder="Ej: Reunión, Clase, Gimnasio…"
              onChange={(e) => set("title", e.target.value)}
              className={inputClass}
            />
          </Field>

          {error ? (
            <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-600 dark:text-rose-400">
              {error}
            </p>
          ) : null}

          <div className="flex items-center justify-between gap-2 pt-1">
            {isEditing ? (
              <Button
                variant="danger"
                size="sm"
                onClick={remove}
                disabled={pending}
              >
                <Trash2 className="h-4 w-4" aria-hidden /> Borrar
              </Button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <Button variant="ghost" onClick={onClose} disabled={pending}>
                Cancelar
              </Button>
              <Button onClick={submit} disabled={pending}>
                {pending ? "Guardando…" : "Guardar"}
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

const inputClass =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function ToggleRow({
  icon,
  label,
  checked,
  onChange,
}: {
  icon: React.ReactNode;
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-2 text-sm">
        {icon}
        {label}
      </span>
      <Switch checked={checked} onChange={onChange} label={label} />
    </div>
  );
}
