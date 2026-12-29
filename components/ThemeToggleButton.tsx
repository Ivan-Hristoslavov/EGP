"use client";

import clsx from "clsx";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export default function ThemeToggleButton({
  className,
}: {
  className?: string;
} = {}) {
  const { resolvedTheme: theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-11 w-11 shrink-0 rounded-full bg-egp-beige dark:bg-gray-700" />
    );
  }

  return (
    <button
      aria-label={
        theme === "light" ? "Switch to dark mode" : "Switch to light mode"
      }
      className={clsx(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-egp-beige text-ink transition-[background-color,transform] duration-300 ease-egp hover:bg-sand active:scale-95 dark:bg-gray-700 dark:text-sand dark:hover:bg-gray-600",
        className,
      )}
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      {theme === "light" ? (
        <Moon className="w-5 h-5" />
      ) : (
        <Sun className="w-5 h-5" />
      )}
    </button>
  );
}
