"use client";

import { useState } from "react";

export default function ContactPage() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    const form = new FormData(e.currentTarget);
    const entry = {
      id: crypto.randomUUID(),
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      subject: String(form.get("subject") ?? ""),
      message: String(form.get("message") ?? ""),
      createdAt: new Date().toISOString(),
    };
    const saved = JSON.parse(localStorage.getItem("apex_demo_messages") || "[]") as typeof entry[];
    localStorage.setItem("apex_demo_messages", JSON.stringify([entry, ...saved]));
    setMessage("Message saved in this browser. This demo does not send real emails.");
    (e.currentTarget as HTMLFormElement).reset();
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-2xl px-6 py-24">
      <p className="mb-4 text-sm font-medium text-[var(--accent-apex)]">Contact</p>
      <h1 className="mb-8 text-5xl">Talk to the atelier.</h1>
      <p className="mb-8 text-[var(--text-secondary)]">
        Questions about a concept machine or the APEX atelier? Leave a note. This demo stores your message locally in this browser.
      </p>

      <form onSubmit={handleSubmit} className="raised flex flex-col gap-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm">Name</span>
            <input name="name" required className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-4 py-3" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm">Email</span>
            <input type="email" name="email" required className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-4 py-3" />
          </label>
        </div>
        <label className="block">
          <span className="mb-1 block text-sm">Subject</span>
          <input name="subject" required className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-4 py-3" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm">Message</span>
          <textarea name="message" required rows={6} className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-4 py-3" />
        </label>
        {error && <p className="text-sm text-red-400">{error}</p>}
        {message && <p className="text-sm text-[var(--text-secondary)]">{message}</p>}
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-[var(--accent-apex)] py-4 text-sm font-semibold text-white disabled:opacity-50"
        >
          {busy ? "Sending…" : "Send message"}
        </button>
      </form>
    </div>
  );
}