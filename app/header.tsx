"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

type Me = { email: string; role: "supervisor" | "volunteer" };

export default function Header() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const response = await fetch("/api/me");
        const data = await response.json();
        if (data.ok && data.email) setMe({ email: data.email, role: data.role });
      } catch {
        // The page still works; only the sign-in line is hidden.
      }
    })();
  }, []);

  if (!me) return null;

  async function signOut() {
    await authClient.signOut();
    router.push("/sign-in");
    router.refresh();
  }

  return (
    <p className="signed-in">
      Signed in: {me.email} ({me.role}) <button onClick={signOut}>Sign out</button>
    </p>
  );
}
