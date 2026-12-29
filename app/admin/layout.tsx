"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import {
  AdminShell,
  AdminShellLoading,
} from "@/components/admin/shell/AdminShell";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  // Admin pages read the browser date and theme, so they start after mounting.
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    if (pathname === "/admin/login") {
      setIsAuthenticated(false);
      setIsLoading(false);

      return;
    }

    let cancelled = false;

    async function verifySession() {
      setIsLoading(true);
      try {
        const res = await fetch("/api/admin/auth", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        if (cancelled) return;
        if (res.ok) {
          setIsAuthenticated(true);
          setIsLoading(false);
        } else {
          setIsAuthenticated(false);
          setIsLoading(false);
          router.replace("/admin/login");
        }
      } catch {
        if (cancelled) return;
        setIsAuthenticated(false);
        setIsLoading(false);
        router.replace("/admin/login");
      }
    }

    void verifySession();

    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  if (!hasMounted) return null;
  if (pathname === "/admin/login") return <>{children}</>;
  if (isLoading && !isAuthenticated) return <AdminShellLoading />;
  if (!isAuthenticated) return null;

  const signOut = async () => {
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
    } catch (error) {
      console.error("Logout failed:", error);
    }
    router.push("/admin/login");
  };

  return <AdminShell onSignOut={signOut}>{children}</AdminShell>;
}
