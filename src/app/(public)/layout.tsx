"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  // Check if we're on the homepage (dark hero)
  const isDarkHero = pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/pricing", label: "Pricing" },
    { href: "/locations", label: "Locations" },
    { href: "/features", label: "Features" },
    { href: "/blog", label: "Blog" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-snow)]">
      {/* Navigation */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled || !isDarkHero
            ? "bg-[var(--color-pure)]/95 backdrop-blur-md border-b border-[var(--color-mist)]"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div
                className={`w-10 h-10 flex items-center justify-center font-display font-bold text-lg transition-colors ${
                  scrolled || !isDarkHero
                    ? "bg-[var(--color-void)] text-[var(--color-pure)]"
                    : "bg-[var(--color-accent)] text-[var(--color-void)]"
                }`}
              >
                P
              </div>
              <span
                className={`font-display font-bold text-xl transition-colors ${
                  scrolled || !isDarkHero ? "text-[var(--color-void)]" : "text-[var(--color-pure)]"
                }`}
              >
                ProxyHub
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-2 font-medium text-sm transition-colors ${
                    pathname === link.href
                      ? scrolled || !isDarkHero
                        ? "text-[var(--color-void)]"
                        : "text-[var(--color-accent)]"
                      : scrolled || !isDarkHero
                      ? "text-[var(--color-slate)] hover:text-[var(--color-void)]"
                      : "text-[var(--color-fog)] hover:text-[var(--color-pure)]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Auth Buttons */}
            <div className="hidden lg:flex items-center gap-4">
              <Link
                href="/login"
                className={`px-4 py-2 font-display font-semibold text-sm transition-colors ${
                  scrolled || !isDarkHero
                    ? "text-[var(--color-void)] hover:text-[var(--color-accent)]"
                    : "text-[var(--color-pure)] hover:text-[var(--color-accent)]"
                }`}
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className={`px-5 py-2.5 font-display font-semibold text-sm border-[2px] transition-all ${
                  scrolled || !isDarkHero
                    ? "bg-[var(--color-void)] text-[var(--color-pure)] border-[var(--color-void)] hover:bg-[var(--color-charcoal)]"
                    : "bg-[var(--color-accent)] text-[var(--color-void)] border-[var(--color-accent)] hover:bg-transparent hover:text-[var(--color-accent)]"
                }`}
              >
                Get Started
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`lg:hidden p-2 transition-colors ${
                scrolled || !isDarkHero
                  ? "text-[var(--color-void)]"
                  : "text-[var(--color-pure)]"
              }`}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[var(--color-pure)] border-t border-[var(--color-mist)]">
            <nav className="px-6 py-6 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`block px-4 py-3 font-medium transition-colors ${
                    pathname === link.href
                      ? "text-[var(--color-accent)] bg-[var(--color-accent-glow)]"
                      : "text-[var(--color-void)] hover:bg-[var(--color-mist)]"
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-4 mt-4 border-t border-[var(--color-mist)] space-y-2">
                <Link
                  href="/login"
                  className="block px-4 py-3 font-display font-semibold text-[var(--color-void)]"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="block px-4 py-3 bg-[var(--color-void)] text-[var(--color-pure)] font-display font-semibold text-center"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Get Started
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main>{children}</main>

      {/* Footer */}
      <footer className="bg-[var(--color-void)] text-[var(--color-fog)] grain relative overflow-hidden">
        {/* Grid pattern */}
        <div className="absolute inset-0 grid-pattern opacity-30" />

        <div className="relative z-10">
          {/* Main Footer Content */}
          <div className="max-w-7xl mx-auto px-6 lg:px-12 py-20">
            <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8">
              {/* Brand Column */}
              <div className="lg:col-span-2">
                <Link href="/" className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-[var(--color-accent)] flex items-center justify-center font-display font-bold text-lg text-[var(--color-void)]">
                    P
                  </div>
                  <span className="font-display font-bold text-xl text-[var(--color-pure)]">
                    ProxyHub
                  </span>
                </Link>
                <p className="text-[var(--color-fog)] leading-relaxed mb-6 max-w-sm">
                  Premium proxy infrastructure for businesses that demand reliability,
                  speed, and global coverage.
                </p>
                {/* Social Links */}
                <div className="flex gap-4">
                  {["twitter", "github", "discord"].map((social) => (
                    <a
                      key={social}
                      href="#"
                      className="w-10 h-10 border border-[var(--color-graphite)] flex items-center justify-center text-[var(--color-fog)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] transition-colors"
                    >
                      <span className="sr-only">{social}</span>
                      {social === "twitter" && (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                        </svg>
                      )}
                      {social === "github" && (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                          <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                        </svg>
                      )}
                      {social === "discord" && (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z" />
                        </svg>
                      )}
                    </a>
                  ))}
                </div>
              </div>

              {/* Products */}
              <div>
                <h4 className="font-display font-semibold text-[var(--color-pure)] mb-6">
                  Products
                </h4>
                <ul className="space-y-3">
                  {["Residential Proxies", "Datacenter Proxies", "Static Residential", "Mobile Proxies"].map((item) => (
                    <li key={item}>
                      <Link href="/pricing" className="text-sm hover:text-[var(--color-accent)] transition-colors">
                        {item}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Resources */}
              <div>
                <h4 className="font-display font-semibold text-[var(--color-pure)] mb-6">
                  Resources
                </h4>
                <ul className="space-y-3">
                  {[
                    { label: "Features", href: "/features" },
                    { label: "Locations", href: "/locations" },
                    { label: "Blog", href: "/blog" },
                    { label: "Help Center", href: "/contact" },
                  ].map((item) => (
                    <li key={item.label}>
                      <Link href={item.href} className="text-sm hover:text-[var(--color-accent)] transition-colors">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Company */}
              <div>
                <h4 className="font-display font-semibold text-[var(--color-pure)] mb-6">
                  Company
                </h4>
                <ul className="space-y-3">
                  {[
                    { label: "About", href: "/features" },
                    { label: "Contact", href: "/contact" },
                    { label: "Privacy Policy", href: "/contact" },
                    { label: "Terms of Service", href: "/contact" },
                  ].map((item) => (
                    <li key={item.label}>
                      <Link href={item.href} className="text-sm hover:text-[var(--color-accent)] transition-colors">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-[var(--color-graphite)]">
            <div className="max-w-7xl mx-auto px-6 lg:px-12 py-6 flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-sm text-[var(--color-slate)]">
                &copy; {new Date().getFullYear()} ProxyHub. All rights reserved.
              </p>
              <div className="flex items-center gap-6 text-sm">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[var(--color-success)] animate-pulse" />
                  All Systems Operational
                </span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
