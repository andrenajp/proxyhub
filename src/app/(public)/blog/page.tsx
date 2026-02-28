"use client";

import { useState } from "react";
import Link from "next/link";

const BLOG_POSTS = [
  {
    slug: "residential-vs-datacenter-proxies",
    title: "Residential vs Datacenter Proxies: Which One Should You Choose?",
    excerpt: "Understanding the key differences between residential and datacenter proxies, and when to use each type for your specific needs.",
    category: "Guides",
    date: "Feb 20, 2026",
    readTime: "5 min",
  },
  {
    slug: "web-scraping-best-practices",
    title: "Web Scraping Best Practices in 2026",
    excerpt: "Learn the most effective techniques for web scraping while avoiding detection and maintaining high success rates.",
    category: "Tutorials",
    date: "Feb 18, 2026",
    readTime: "8 min",
  },
  {
    slug: "proxy-rotation-strategies",
    title: "Advanced Proxy Rotation Strategies for Large Scale Operations",
    excerpt: "Discover advanced rotation techniques that will help you scale your operations without getting blocked.",
    category: "Advanced",
    date: "Feb 15, 2026",
    readTime: "10 min",
  },
  {
    slug: "setting-up-proxies-python",
    title: "How to Set Up Proxies in Python: Complete Guide",
    excerpt: "Step-by-step tutorial on configuring proxies with popular Python libraries like requests, Scrapy, and Selenium.",
    category: "Tutorials",
    date: "Feb 12, 2026",
    readTime: "7 min",
  },
  {
    slug: "geo-targeting-use-cases",
    title: "5 Creative Ways to Use Geo-Targeted Proxies",
    excerpt: "Explore innovative use cases for geo-targeted proxies beyond web scraping, from market research to content testing.",
    category: "Use Cases",
    date: "Feb 10, 2026",
    readTime: "6 min",
  },
  {
    slug: "proxy-authentication-methods",
    title: "Understanding Proxy Authentication Methods",
    excerpt: "A comprehensive overview of different authentication methods for proxies and when to use each one.",
    category: "Guides",
    date: "Feb 8, 2026",
    readTime: "4 min",
  },
];

const CATEGORIES = ["All", "Guides", "Tutorials", "Advanced", "Use Cases"];

export default function BlogPage() {
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredPosts = activeCategory === "All"
    ? BLOG_POSTS
    : BLOG_POSTS.filter((post) => post.category === activeCategory);

  return (
    <div className="min-h-screen bg-[var(--color-snow)] pt-20">
      {/* Hero Header */}
      <section className="relative bg-[var(--color-void)] grain overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-50" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 py-20 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-block text-[var(--color-accent)] font-display font-semibold text-sm uppercase tracking-wider mb-4">
              Blog
            </span>
            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-[var(--color-pure)] leading-[0.95] mb-6">
              Insights &
              <br />
              <span className="text-[var(--color-slate)]">Tutorials</span>
            </h1>
            <p className="text-xl text-[var(--color-fog)] max-w-xl">
              Guides, tutorials, and insights about proxies and web automation.
            </p>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="relative z-10 border-t border-[var(--color-graphite)]">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="flex overflow-x-auto">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`relative px-6 py-5 font-display font-semibold text-sm uppercase tracking-wider transition-colors whitespace-nowrap ${
                    activeCategory === category
                      ? "text-[var(--color-accent)]"
                      : "text-[var(--color-fog)] hover:text-[var(--color-pure)]"
                  }`}
                >
                  {category}
                  {activeCategory === category && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[var(--color-accent)]" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Post */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-12">
        <div className="bg-[var(--color-void)] border-brutal border-[var(--color-accent)] p-8 lg:p-12 grain">
          <span className="inline-block bg-[var(--color-accent)] text-[var(--color-void)] text-xs font-display font-bold uppercase tracking-wider px-3 py-1 mb-6">
            Featured
          </span>
          <h2 className="font-display text-2xl md:text-4xl font-bold text-[var(--color-pure)] mb-4 max-w-2xl">
            The Complete Guide to Proxy Types in 2026
          </h2>
          <p className="text-[var(--color-fog)] mb-8 max-w-2xl leading-relaxed">
            Everything you need to know about residential, datacenter, mobile, and ISP proxies.
            Learn which type is best for your use case.
          </p>
          <Link
            href="/blog/complete-guide-proxy-types"
            className="group inline-flex items-center text-[var(--color-accent)] font-display font-semibold hover:text-[var(--color-pure)] transition-colors"
          >
            Read Article
            <svg className="w-5 h-5 ml-2 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </section>

      {/* Blog Grid */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 pb-16 lg:pb-24">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPosts.map((post, index) => (
            <article
              key={post.slug}
              className="bg-[var(--color-pure)] border-brutal overflow-hidden group hover:translate-x-[-4px] hover:translate-y-[-4px] transition-transform"
              style={{ boxShadow: "4px 4px 0 var(--color-mist)" }}
            >
              {/* Image Placeholder */}
              <div className="h-48 bg-[var(--color-void)] flex items-center justify-center relative overflow-hidden">
                <span className="font-display text-8xl font-bold text-[var(--color-graphite)]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="absolute top-4 left-4">
                  <span className="bg-[var(--color-accent)] text-[var(--color-void)] text-xs font-display font-bold uppercase px-3 py-1">
                    {post.category}
                  </span>
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-center gap-3 text-sm text-[var(--color-slate)] mb-3">
                  <span>{post.date}</span>
                  <span className="w-1 h-1 bg-[var(--color-slate)] rounded-full" />
                  <span>{post.readTime}</span>
                </div>
                <h3 className="font-display font-bold text-lg text-[var(--color-void)] mb-3 line-clamp-2 group-hover:text-[var(--color-accent)] transition-colors">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h3>
                <p className="text-sm text-[var(--color-slate)] mb-4 line-clamp-2 leading-relaxed">
                  {post.excerpt}
                </p>
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center text-[var(--color-void)] font-display font-semibold text-sm hover:text-[var(--color-accent)] transition-colors"
                >
                  Read more
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>
            </article>
          ))}
        </div>

        {filteredPosts.length === 0 && (
          <div className="text-center py-16">
            <p className="text-[var(--color-slate)] font-display">No posts found in this category.</p>
          </div>
        )}
      </section>

      {/* Newsletter */}
      <section className="bg-[var(--color-pure)] border-t border-[var(--color-mist)]">
        <div className="max-w-2xl mx-auto px-6 lg:px-12 py-16 lg:py-24 text-center">
          <span className="text-[var(--color-accent-dim)] font-display font-semibold text-sm uppercase tracking-wider">
            Newsletter
          </span>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-[var(--color-void)] mt-3 mb-4">
            Stay Updated
          </h2>
          <p className="text-[var(--color-slate)] mb-8">
            Subscribe to our newsletter for the latest proxy tips, guides, and industry news.
          </p>
          <form className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-4 border-brutal bg-[var(--color-snow)] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
            />
            <button
              type="submit"
              className="px-8 py-4 bg-[var(--color-void)] text-[var(--color-pure)] font-display font-semibold border-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] transition-transform"
              style={{ boxShadow: "2px 2px 0 var(--color-accent)" }}
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
