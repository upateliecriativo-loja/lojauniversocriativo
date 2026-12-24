"use client";

import { useState } from "react";

export function RequestAccessForm() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await fetch("/api/conta/solicitar-acesso", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setSent(true);
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-2xl border border-wine-900/10 bg-white p-6">
        <p className="text-ink-900">
          Se houver pedidos com o e-mail <strong>{email}</strong>, enviamos um link de acesso
          para ele agora. Confira sua caixa de entrada (e o spam).
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-wine-900/10 bg-white p-6">
      <p className="text-ink-900/70">
        Digite o e-mail usado na compra para receber um link de acesso aos seus pedidos.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          required
          placeholder="seu@email.com"
          className="input flex-1"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit" disabled={submitting} className="btn-primary whitespace-nowrap">
          {submitting ? "Enviando..." : "Enviar link de acesso"}
        </button>
      </div>
    </form>
  );
}
