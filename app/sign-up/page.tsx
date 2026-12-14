"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    const result = await authClient.signUp.email({ name, email, password });
    if (result.error) {
      setError(result.error.message ?? "The account was not created.");
      return;
    }

    router.push("/families");
    router.refresh();
  }

  return (
    <main id="main">
      <h1>Create an account</h1>

      <form onSubmit={submit}>
        <p>
          <label>
            Name{" "}
            <input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
        </p>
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
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
        </p>
        <button type="submit">Create account</button>
      </form>

      {error !== "" && <p role="alert">{error}</p>}

      <p>
        Already have an account? <a href="/sign-in">Sign in</a>.
      </p>
    </main>
  );
}
