"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";

import ThemeToggleButton from "@/components/ThemeToggleButton";

const fieldClassName =
  "h-14 w-full rounded-full border border-gray-300 bg-white px-6 text-[17px] text-ink outline-none transition-shadow focus:border-egp-green focus:ring-2 focus:ring-egp-green/25 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:focus:border-sand dark:focus:ring-sand/25";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const normalizeEmail = (value: string) =>
    value
      .replace(/[\u200B-\u200D\uFEFF]/g, "")
      .trim()
      .toLowerCase();

  const normalizePassword = (value: string) =>
    value.replace(/[\u200B-\u200D\uFEFF]/g, "").trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const payload = {
      email: normalizeEmail(email),
      password: normalizePassword(password),
    };

    try {
      const response = await fetch("/api/admin/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        router.push("/admin/dashboard");
      } else {
        const data = await response.json();

        setError(data.error || "Invalid credentials");
      }
    } catch {
      setError("Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-paper p-2.5 text-ink dark:bg-gray-950 dark:text-white lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden rounded-[40px] rounded-br-[220px] lg:block">
        <Image
          fill
          priority
          alt="The EGP Aesthetics clinic"
          className="egp-settle object-cover"
          sizes="55vw"
          src="/images/site/room.jpg"
        />
      </div>

      <div className="flex min-h-[calc(100vh-20px)] flex-col">
        <div className="flex items-center justify-between p-3 sm:p-5">
          <Link
            className="flex min-h-[44px] items-center gap-2 rounded-full px-4 transition-colors hover:bg-white dark:hover:bg-gray-800"
            href="/"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Website
          </Link>
          <ThemeToggleButton />
        </div>
        <div className="m-auto w-full max-w-[460px] px-4 pb-16 sm:px-6">
          <Image
            priority
            alt="EGP Aesthetics London"
            className="egp-rise h-7 w-[200px] object-contain object-left dark:hidden"
            height={91}
            src="/images/site/logo-black.png"
            width={652}
          />
          <Image
            priority
            alt="EGP Aesthetics London"
            className="egp-rise hidden h-7 w-[200px] object-contain object-left dark:block"
            height={91}
            src="/images/site/logo-white.png"
            width={652}
          />
          <h1
            className="egp-rise m-0 mt-9 text-[clamp(38px,5vw,58px)] font-light leading-none tracking-[-0.04em]"
            style={{ "--i": 1 } as React.CSSProperties}
          >
            Sign in
          </h1>
          <form
            className="egp-rise mt-10 space-y-6"
            style={{ "--i": 2 } as React.CSSProperties}
            onSubmit={handleSubmit}
          >
            <label className="block">
              <span className="mb-2 block font-medium">Email</span>
              <input
                required
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect="off"
                className={fieldClassName}
                name="email"
                spellCheck="false"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <div>
              <label className="mb-2 block font-medium" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <input
                  required
                  autoCapitalize="none"
                  autoComplete="current-password"
                  autoCorrect="off"
                  className={`${fieldClassName} pr-14`}
                  id="password"
                  name="password"
                  spellCheck="false"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <button
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-1.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                  type="button"
                  onClick={() => setShowPassword((shown) => !shown)}
                >
                  {showPassword ? (
                    <EyeOff aria-hidden="true" className="h-5 w-5" />
                  ) : (
                    <Eye aria-hidden="true" className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>
            {error && (
              <p
                className="m-0 rounded-3xl bg-danger-50 px-5 py-3.5 text-danger-700 dark:bg-danger-100 dark:text-danger-800"
                role="alert"
              >
                {error}
              </p>
            )}
            <button
              className="flex min-h-[56px] w-full items-center justify-center rounded-full bg-ink font-medium text-white transition-[background-color,transform] duration-300 ease-egp hover:bg-egp-green active:scale-[0.98] disabled:opacity-60 dark:bg-sand dark:text-ink dark:hover:bg-egp-beige"
              disabled={isLoading}
              type="submit"
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
