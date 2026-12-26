"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

export default function HomePage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/login");
      return;
    }

    const role = (session.user as { role?: string }).role;
    if (role === "SUPER_ADMIN" || role === "HR_ADMIN") {
      router.replace("/admin");
    } else {
      router.replace("/portal");
    }
  }, [session, isPending, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[hsl(var(--background))]">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-[#0F294A] text-white font-bold flex items-center justify-center animate-pulse">
          AP
        </div>
        <p className="text-sm text-[hsl(var(--muted-foreground))]">
          Loading amer-porichoi...
        </p>
      </div>
    </div>
  );
}
