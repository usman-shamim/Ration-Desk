"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    const result = await authClient.signIn.email({ email, password });
    if (result.error) {
      setError(result.error.message ?? "Email or password is wrong.");
      return;
    }

    router.push("/families");
    router.refresh();
  }

  return (
    <main id="main">
      <h1>Sign in</h1>

      <form onSubmit={submit}>
        <p>
          <label>
            Email{" "}
            <input
              type="email"
              autoComplete="email"
              spellCheck={false}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
        </p>
        <p>
          <label>
            Password{" "}
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
        </p>
        <button type="submit">Sign in</button>
      </form>

      {error !== "" && <p role="alert">{error}</p>}

      <p>
        No account yet? <a href="/sign-up">Create one</a>.
      </p>
    </main>
  );
}
