"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/dashboard";
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;
    const name = formData.get("name") as string;

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Registration failed");
      } else {
        // Auto sign-in after registration
        const result = await signIn("credentials", {
          email,
          password,
          redirect: false,
        });

        if (result?.error) {
          router.push("/login?registered=true");
        } else {
          router.push(redirectUrl);
          router.refresh();
        }
      }
    } catch {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 text-sm">
          {error}
        </div>
      )}

      <div className="space-y-2">
        <label htmlFor="name" className="block font-display font-semibold text-sm text-[var(--color-void)]">
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="John Doe"
          className="w-full px-4 py-3 border-brutal bg-[var(--color-snow)] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="email" className="block font-display font-semibold text-sm text-[var(--color-void)]">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          className="w-full px-4 py-3 border-brutal bg-[var(--color-snow)] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="block font-display font-semibold text-sm text-[var(--color-void)]">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          placeholder="At least 8 characters"
          className="w-full px-4 py-3 border-brutal bg-[var(--color-snow)] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="confirmPassword" className="block font-display font-semibold text-sm text-[var(--color-void)]">
          Confirm Password
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          placeholder="Confirm your password"
          className="w-full px-4 py-3 border-brutal bg-[var(--color-snow)] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="group w-full py-4 bg-[var(--color-void)] text-[var(--color-pure)] font-display font-semibold border-brutal transition-all hover:translate-x-[-4px] hover:translate-y-[-4px] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-x-0 disabled:hover:translate-y-0"
        style={{ boxShadow: "4px 4px 0 var(--color-accent)" }}
      >
        {loading ? (
          <span className="flex items-center justify-center">
            <svg className="animate-spin -ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Creating account...
          </span>
        ) : (
          "Create account"
        )}
      </button>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex bg-[var(--color-void)] grain">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-30" />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-12 h-12 bg-[var(--color-accent)] flex items-center justify-center font-display font-bold text-xl text-[var(--color-void)]">
              P
            </div>
            <span className="font-display font-bold text-2xl text-[var(--color-pure)]">
              ProxyHub
            </span>
          </Link>

          <div className="max-w-md">
            <h1 className="font-display text-5xl font-bold text-[var(--color-pure)] leading-tight mb-6">
              Get
              <br />
              <span className="text-[var(--color-accent)]">Started</span>
            </h1>
            <p className="text-[var(--color-fog)] text-lg leading-relaxed mb-8">
              Create your account and get instant access to premium proxy infrastructure across 195+ countries.
            </p>

            {/* Features */}
            <div className="space-y-4">
              {[
                "Instant proxy activation",
                "99.9% uptime SLA",
                "24/7 support",
              ].map((feature) => (
                <div key={feature} className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 bg-[var(--color-accent)]" />
                  <span className="text-[var(--color-fog)]">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-6 text-[var(--color-fog)]">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[var(--color-success)] animate-pulse" />
              <span className="text-sm">All Systems Operational</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-[var(--color-pure)]">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden mb-8">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[var(--color-void)] flex items-center justify-center font-display font-bold text-lg text-[var(--color-accent)]">
                P
              </div>
              <span className="font-display font-bold text-xl text-[var(--color-void)]">
                ProxyHub
              </span>
            </Link>
          </div>

          <div className="mb-8">
            <h2 className="font-display text-3xl font-bold text-[var(--color-void)] mb-2">
              Create your account
            </h2>
            <p className="text-[var(--color-slate)]">
              Get started with ProxyHub today
            </p>
          </div>

          <Suspense fallback={
            <div className="space-y-5">
              <div className="h-12 bg-[var(--color-mist)] animate-pulse" />
              <div className="h-12 bg-[var(--color-mist)] animate-pulse" />
              <div className="h-12 bg-[var(--color-mist)] animate-pulse" />
              <div className="h-12 bg-[var(--color-mist)] animate-pulse" />
              <div className="h-14 bg-[var(--color-mist)] animate-pulse" />
            </div>
          }>
            <RegisterForm />
          </Suspense>

          <div className="mt-8 text-center">
            <span className="text-[var(--color-slate)]">Already have an account? </span>
            <Link href="/login" className="text-[var(--color-accent-dim)] font-display font-semibold hover:text-[var(--color-accent)] transition-colors">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
