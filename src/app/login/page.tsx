"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
      setError("Usuário ou senha inválidos.");
      setSubmitting(false);
      return;
    }

    router.push(searchParams.get("from") || "/admin");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-900 px-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl bg-sand-50 p-8 shadow-2xl"
      >
        <div className="mb-6 flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Universo Particular" className="h-14 w-auto rounded-lg object-contain shadow-sm" />
          <span className="font-display text-lg text-wine-800">Painel Admin</span>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm text-ink-900/70">Usuário</label>
            <input
              className="w-full rounded-lg border border-wine-900/15 bg-white px-3 py-2 text-sm text-ink-900 outline-none focus:border-wine-600"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-ink-900/70">Senha</label>
            <input
              className="w-full rounded-lg border border-wine-900/15 bg-white px-3 py-2 text-sm text-ink-900 outline-none focus:border-wine-600"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        {error ? <p className="mt-4 text-sm text-wine-700">{error}</p> : null}

        <button
          type="submit"
          disabled={submitting}
          className="mt-6 w-full rounded-full bg-gradient-to-r from-gold-400 to-gold-600 px-6 py-3 text-sm font-semibold text-ink-900 disabled:opacity-50"
        >
          {submitting ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
