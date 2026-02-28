"use client";

import Link from "next/link";
import React from "react";

const FEATURES = [
  {
    title: "Rotating Proxies",
    description: "Automatic IP rotation on every request or at custom intervals. Perfect for web scraping and data collection at scale.",
    icon: "refresh",
  },
  {
    title: "Sticky Sessions",
    description: "Maintain the same IP for extended periods. Ideal for account management and session-based tasks.",
    icon: "lock",
  },
  {
    title: "Geo-Targeting",
    description: "Target specific countries, states, and cities. Access geo-restricted content from anywhere.",
    icon: "globe",
  },
  {
    title: "All Protocols",
    description: "Support for HTTP, HTTPS, and SOCKS5 protocols. Compatible with all major tools and browsers.",
    icon: "protocol",
  },
  {
    title: "24/7 Support",
    description: "Round-the-clock technical support via chat and email. Our team is always ready to help.",
    icon: "support",
  },
  {
    title: "Real-time Dashboard",
    description: "Monitor your usage, manage subscriptions, and control your proxies from a single dashboard.",
    icon: "dashboard",
  },
  {
    title: "Unlimited Bandwidth",
    description: "No bandwidth limits on datacenter proxies. Pay per IP, not per gigabyte.",
    icon: "speed",
  },
  {
    title: "Instant Activation",
    description: "Get your proxies within seconds after payment. No waiting, no manual setup.",
    icon: "zap",
  },
];

const USE_CASES = [
  {
    title: "Web Scraping",
    description: "Extract data from any website without getting blocked. Our rotating IPs ensure high success rates.",
    industries: ["E-commerce", "Market Research", "Lead Generation"],
  },
  {
    title: "Ad Verification",
    description: "Verify your ads appear correctly across different regions. Check competitor ads anonymously.",
    industries: ["Advertising", "Marketing", "Brand Protection"],
  },
  {
    title: "SEO Monitoring",
    description: "Track search rankings from different locations. Monitor competitors' SEO strategies.",
    industries: ["SEO Agencies", "Marketing", "Analytics"],
  },
  {
    title: "Social Media Management",
    description: "Manage multiple accounts safely. Avoid IP-based restrictions and bans.",
    industries: ["Social Media", "Marketing", "Influencers"],
  },
  {
    title: "Price Comparison",
    description: "Compare prices across regions. Monitor competitor pricing in real-time.",
    industries: ["E-commerce", "Travel", "Retail"],
  },
  {
    title: "Account Testing",
    description: "Test user experiences from different locations. Ensure your service works globally.",
    industries: ["QA Testing", "Development", "DevOps"],
  },
];

const ICON_MAP: Record<string, React.ReactNode> = {
  refresh: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  ),
  lock: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  ),
  globe: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  protocol: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  ),
  support: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  ),
  dashboard: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
    </svg>
  ),
  speed: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  ),
  zap: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  ),
};

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-[var(--color-snow)] pt-20">
      {/* Hero Header */}
      <section className="relative bg-[var(--color-void)] grain overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-50" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 py-20 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-block text-[var(--color-accent)] font-display font-semibold text-sm uppercase tracking-wider mb-4">
              Features
            </span>
            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-[var(--color-pure)] leading-[0.95] mb-6">
              Built for
              <br />
              <span className="text-[var(--color-slate)]">Performance</span>
            </h1>
            <p className="text-xl text-[var(--color-fog)] max-w-xl">
              Enterprise-grade proxy infrastructure with all the features you need to scale.
            </p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-16 lg:py-24">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((feature, index) => (
            <div
              key={feature.title}
              className="group bg-[var(--color-pure)] border-brutal p-8 hover:translate-x-[-4px] hover:translate-y-[-4px] transition-transform"
              style={{ boxShadow: "4px 4px 0 var(--color-mist)" }}
            >
              {/* Number */}
              <span className="font-display text-5xl font-bold text-[var(--color-mist)] mb-4 block">
                {String(index + 1).padStart(2, "0")}
              </span>

              {/* Icon */}
              <div className="w-12 h-12 bg-[var(--color-void)] flex items-center justify-center mb-6 text-[var(--color-accent)] group-hover:bg-[var(--color-accent)] group-hover:text-[var(--color-void)] transition-colors">
                {ICON_MAP[feature.icon]}
              </div>

              <h3 className="font-display font-bold text-lg text-[var(--color-void)] mb-3">
                {feature.title}
              </h3>
              <p className="text-sm text-[var(--color-slate)] leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Technical Specs */}
      <section className="bg-[var(--color-void)] grain">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-16 lg:py-24">
          <div className="text-center mb-16">
            <span className="text-[var(--color-accent)] font-display font-semibold text-sm uppercase tracking-wider">
              Technical
            </span>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-[var(--color-pure)] mt-4">
              Specifications
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Protocols */}
            <div className="border border-[var(--color-graphite)] p-8 hover:border-[var(--color-accent)] transition-colors">
              <h3 className="font-display text-lg font-semibold mb-6 text-[var(--color-accent)]">
                Protocols
              </h3>
              <ul className="space-y-3">
                {["HTTP/HTTPS", "SOCKS5", "SOCKS4"].map((item) => (
                  <li key={item} className="flex items-center text-[var(--color-fog)]">
                    <span className="w-1.5 h-1.5 bg-[var(--color-accent)] mr-3" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Authentication */}
            <div className="border border-[var(--color-graphite)] p-8 hover:border-[var(--color-accent)] transition-colors">
              <h3 className="font-display text-lg font-semibold mb-6 text-[var(--color-secondary)]">
                Authentication
              </h3>
              <ul className="space-y-3">
                {["Username/Password", "IP Whitelisting", "2FA Security"].map((item) => (
                  <li key={item} className="flex items-center text-[var(--color-fog)]">
                    <span className="w-1.5 h-1.5 bg-[var(--color-secondary)] mr-3" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Performance */}
            <div className="border border-[var(--color-graphite)] p-8 hover:border-[var(--color-accent)] transition-colors">
              <h3 className="font-display text-lg font-semibold mb-6 text-[var(--color-success)]">
                Performance
              </h3>
              <ul className="space-y-3">
                {["99.9% Uptime SLA", "<50ms Response Time", "Unlimited Concurrent"].map((item) => (
                  <li key={item} className="flex items-center text-[var(--color-fog)]">
                    <span className="w-1.5 h-1.5 bg-[var(--color-success)] mr-3" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-16 lg:py-24">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12">
          <div>
            <span className="text-[var(--color-accent-dim)] font-display font-semibold text-sm uppercase tracking-wider">
              Use Cases
            </span>
            <h2 className="font-display text-3xl md:text-5xl font-bold text-[var(--color-void)] mt-3">
              Popular Applications
            </h2>
          </div>
          <p className="text-[var(--color-slate)] max-w-md lg:text-right">
            Our proxies are trusted by businesses across industries for various applications.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {USE_CASES.map((useCase) => (
            <div
              key={useCase.title}
              className="bg-[var(--color-pure)] border-brutal p-8 group hover:border-[var(--color-accent)] transition-colors"
            >
              <h3 className="font-display font-bold text-lg text-[var(--color-void)] mb-3">
                {useCase.title}
              </h3>
              <p className="text-sm text-[var(--color-slate)] mb-6 leading-relaxed">
                {useCase.description}
              </p>
              <div className="flex flex-wrap gap-2">
                {useCase.industries.map((industry) => (
                  <span
                    key={industry}
                    className="text-xs bg-[var(--color-mist)] text-[var(--color-void)] px-3 py-1"
                  >
                    {industry}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-br from-[var(--color-accent)] to-[#9EF01A]">
        <div className="max-w-4xl mx-auto px-6 lg:px-12 py-16 lg:py-24 text-center">
          <h2 className="font-display text-3xl md:text-5xl font-bold text-[var(--color-void)] mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-lg text-[var(--color-void)]/70 mb-10 max-w-xl mx-auto">
            Join thousands of businesses using ProxyHub for their proxy infrastructure.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex items-center justify-center px-8 py-4 bg-[var(--color-void)] text-[var(--color-pure)] font-display font-semibold text-lg border-brutal transition-all hover:translate-x-[-4px] hover:translate-y-[-4px]"
              style={{ boxShadow: "4px 4px 0 var(--color-charcoal)" }}
            >
              Get Started
              <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center px-8 py-4 text-[var(--color-void)] font-display font-semibold text-lg border-brutal border-[var(--color-void)] hover:bg-[var(--color-void)] hover:text-[var(--color-pure)] transition-colors"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
