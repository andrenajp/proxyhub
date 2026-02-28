"use client";

import { useState } from "react";

const FAQS = [
  {
    q: "How fast can I get my proxies after purchase?",
    a: "Your proxies are activated instantly after payment. You can start using them within seconds.",
  },
  {
    q: "How do I get support?",
    a: "We offer 24/7 support via chat and email. Our team is always ready to help with any questions.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept all major credit cards, PayPal, and cryptocurrency payments.",
  },
  {
    q: "Can I upgrade or downgrade my plan?",
    a: "Yes, you can change your plan at any time. Changes take effect immediately.",
  },
];

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    subject: "general",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject: `${formData.subject}${formData.company ? ` - ${formData.company}` : ""}`,
          message: formData.message,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to send message");
      }

      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-snow)] pt-20">
      {/* Hero Header */}
      <section className="relative bg-[var(--color-void)] grain overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-50" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 py-20 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-block text-[var(--color-accent)] font-display font-semibold text-sm uppercase tracking-wider mb-4">
              Contact
            </span>
            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-[var(--color-pure)] leading-[0.95] mb-6">
              Get in
              <br />
              <span className="text-[var(--color-slate)]">Touch</span>
            </h1>
            <p className="text-xl text-[var(--color-fog)] max-w-xl">
              Have questions? We&apos;d love to hear from you. Send us a message and we&apos;ll respond as soon as possible.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Content */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-16 lg:py-24">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Contact Info */}
          <div className="lg:col-span-1 space-y-8">
            {/* Email */}
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 bg-[var(--color-accent)] flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-[var(--color-void)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h3 className="font-display font-bold text-[var(--color-void)] mb-1">Email</h3>
                <p className="text-[var(--color-slate)]">support@proxyhub.com</p>
                <p className="text-[var(--color-slate)]">sales@proxyhub.com</p>
              </div>
            </div>

            {/* Live Chat */}
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 bg-[var(--color-success)] flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-[var(--color-void)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <div>
                <h3 className="font-display font-bold text-[var(--color-void)] mb-1">Live Chat</h3>
                <p className="text-[var(--color-slate)]">Available 24/7</p>
                <button className="text-[var(--color-accent-dim)] font-display font-semibold hover:text-[var(--color-accent)] mt-1 flex items-center gap-1 transition-colors">
                  Start a conversation
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Response Time */}
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 bg-[var(--color-secondary)] flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-[var(--color-pure)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className="font-display font-bold text-[var(--color-void)] mb-1">Response Time</h3>
                <p className="text-[var(--color-slate)]">We typically respond within 2 hours during business hours</p>
              </div>
            </div>

            {/* FAQ Link Box */}
            <div className="bg-[var(--color-mist)] p-6 border-brutal">
              <h3 className="font-display font-bold text-[var(--color-void)] mb-2">Looking for quick answers?</h3>
              <p className="text-[var(--color-slate)] text-sm mb-4">
                Check out our FAQ section below for answers to common questions.
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-[var(--color-pure)] border-brutal p-8 lg:p-10">
              {submitted ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-[var(--color-success)] flex items-center justify-center mx-auto mb-6">
                    <svg className="w-10 h-10 text-[var(--color-void)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[var(--color-void)] mb-3">Message Sent!</h3>
                  <p className="text-[var(--color-slate)] mb-8 max-w-md mx-auto">
                    Thank you for reaching out. We&apos;ll get back to you within 24 hours.
                  </p>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({ name: "", email: "", company: "", subject: "general", message: "" });
                    }}
                    className="text-[var(--color-accent-dim)] font-display font-semibold hover:text-[var(--color-accent)] transition-colors"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {error && (
                    <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 text-sm">
                      {error}
                    </div>
                  )}
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block font-display font-semibold text-sm text-[var(--color-void)] mb-2">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-3 border-brutal bg-[var(--color-snow)] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
                        placeholder="John Doe"
                      />
                    </div>
                    <div>
                      <label className="block font-display font-semibold text-sm text-[var(--color-void)] mb-2">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-3 border-brutal bg-[var(--color-snow)] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
                        placeholder="john@example.com"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block font-display font-semibold text-sm text-[var(--color-void)] mb-2">
                        Company
                      </label>
                      <input
                        type="text"
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        className="w-full px-4 py-3 border-brutal bg-[var(--color-snow)] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
                        placeholder="Your company name"
                      />
                    </div>
                    <div>
                      <label className="block font-display font-semibold text-sm text-[var(--color-void)] mb-2">
                        Subject *
                      </label>
                      <select
                        required
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        className="w-full px-4 py-3 border-brutal bg-[var(--color-snow)] focus:outline-none focus:border-[var(--color-accent)] transition-colors appearance-none cursor-pointer"
                      >
                        <option value="general">General Inquiry</option>
                        <option value="sales">Sales Question</option>
                        <option value="support">Technical Support</option>
                        <option value="billing">Billing Issue</option>
                        <option value="partnership">Partnership</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-display font-semibold text-sm text-[var(--color-void)] mb-2">
                      Message *
                    </label>
                    <textarea
                      required
                      rows={6}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-4 py-3 border-brutal bg-[var(--color-snow)] focus:outline-none focus:border-[var(--color-accent)] transition-colors resize-none"
                      placeholder="How can we help you?"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-4">
                    <p className="text-sm text-[var(--color-slate)]">
                      * Required fields
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="group inline-flex items-center px-8 py-4 bg-[var(--color-void)] text-[var(--color-pure)] font-display font-semibold border-brutal transition-all hover:translate-x-[-4px] hover:translate-y-[-4px] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-x-0 disabled:hover:translate-y-0"
                      style={{ boxShadow: "4px 4px 0 var(--color-accent)" }}
                    >
                      {submitting ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Sending...
                        </>
                      ) : (
                        <>
                          Send Message
                          <svg className="w-5 h-5 ml-2 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                          </svg>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-[var(--color-pure)] border-t border-[var(--color-mist)]">
        <div className="max-w-4xl mx-auto px-6 lg:px-12 py-16 lg:py-24">
          <div className="text-center mb-12">
            <span className="text-[var(--color-accent-dim)] font-display font-semibold text-sm uppercase tracking-wider">
              FAQ
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-[var(--color-void)] mt-3">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {FAQS.map((faq, i) => (
              <div key={i} className="bg-[var(--color-snow)] border-brutal p-6">
                <h3 className="font-display font-bold text-[var(--color-void)] mb-3">{faq.q}</h3>
                <p className="text-sm text-[var(--color-slate)] leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
