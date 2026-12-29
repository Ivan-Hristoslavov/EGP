"use client";

import type { ThemeProviderProps } from "next-themes";
import type { AdminProfile } from "@/lib/admin-profile";

import * as React from "react";
import { HeroUIProvider } from "@heroui/system";
import { usePathname, useRouter } from "next/navigation";
import { ThemeProvider as NextThemesProvider } from "next-themes";

import { AdminProfileProvider } from "@/components/AdminProfileContext";
import { SiteDataProvider } from "@/contexts/SiteDataContext";

export interface ProvidersProps {
  children: React.ReactNode;
  themeProps?: ThemeProviderProps;
  initialAdminProfile?: AdminProfile | null;
}

declare module "@react-types/shared" {
  interface RouterConfig {
    routerOptions: NonNullable<
      Parameters<ReturnType<typeof useRouter>["push"]>[1]
    >;
  }
}

export function Providers({
  children,
  themeProps,
  initialAdminProfile = null,
}: ProvidersProps) {
  const router = useRouter();
  const isAdmin = usePathname()?.startsWith("/admin");

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={true}
      // The public site has one, light, design; dark mode belongs to the admin.
      forcedTheme={isAdmin ? undefined : "light"}
      themes={["light", "dark"]}
      {...themeProps}
    >
      <HeroUIProvider navigate={router.push}>
        <AdminProfileProvider initialProfile={initialAdminProfile}>
          <SiteDataProvider initialProfile={initialAdminProfile}>
            {children}
          </SiteDataProvider>
        </AdminProfileProvider>
      </HeroUIProvider>
    </NextThemesProvider>
  );
}
