"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function AuthPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });

      if (response.status === 429) {
        setError("試行回数が上限に達しました。しばらく待ってから再度お試しください。");
        return;
      }

      if (!response.ok) {
        setError("アクセスコードが正しくありません。");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("通信エラーが発生しました。もう一度お試しください。");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-lg"
      >
        <h1 className="mb-2 text-center text-xl font-semibold text-[var(--foreground)]">Claude チャット</h1>
        <p className="mb-6 text-center text-sm text-[var(--muted)]">4桁のアクセスコードを入力してください</p>

        <label htmlFor="access-code" className="sr-only">
          アクセスコード
        </label>
        <input
          id="access-code"
          type="password"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={4}
          autoFocus
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 4))}
          className="mb-4 w-full rounded-lg border border-[var(--border)] bg-transparent px-4 py-3 text-center text-2xl tracking-[0.5em] text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          placeholder="----"
        />

        {error && (
          <p role="alert" className="mb-4 text-center text-sm text-red-500">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={code.length !== 4 || isSubmitting}
          className="w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "確認中..." : "ログイン"}
        </button>
      </form>
    </main>
  );
}
