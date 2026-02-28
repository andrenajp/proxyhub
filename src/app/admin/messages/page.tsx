"use client";

import { useEffect, useState } from "react";

interface Message {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

const STATUS_COLORS: Record<string, string> = {
  NEW: "bg-[var(--color-accent)] text-[var(--color-void)]",
  READ: "bg-[var(--color-secondary)] text-[var(--color-pure)]",
  REPLIED: "bg-[var(--color-success)] text-[var(--color-void)]",
  CLOSED: "bg-[var(--color-mist)] text-[var(--color-slate)]",
};

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = () => {
    fetch("/api/contact")
      .then((res) => res.json())
      .then((data) => {
        setMessages(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const updateStatus = async (id: string, status: string) => {
    await fetch("/api/contact", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    fetchMessages();
    if (selectedMessage?.id === id) {
      setSelectedMessage({ ...selectedMessage, status });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-[3px] border-[var(--color-mist)] border-t-[var(--color-accent)] rounded-full animate-spin" />
      </div>
    );
  }

  const newCount = messages.filter((m) => m.status === "NEW").length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl font-bold text-[var(--color-void)]">Messages</h1>
        <p className="text-[var(--color-slate)] mt-1">
          {messages.length} total messages, {newCount} new
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Messages List */}
        <div className="lg:col-span-1 bg-[var(--color-pure)] border-brutal overflow-hidden">
          <div className="divide-y divide-[var(--color-mist)] max-h-[600px] overflow-y-auto">
            {messages.map((msg) => (
              <button
                key={msg.id}
                onClick={() => {
                  setSelectedMessage(msg);
                  if (msg.status === "NEW") {
                    updateStatus(msg.id, "READ");
                  }
                }}
                className={`w-full p-4 text-left hover:bg-[var(--color-snow)] transition-colors ${
                  selectedMessage?.id === msg.id ? "bg-[var(--color-snow)]" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="font-medium text-[var(--color-void)] truncate">{msg.name}</span>
                  <span className={`px-2 py-0.5 text-xs font-bold flex-shrink-0 ${STATUS_COLORS[msg.status]}`}>
                    {msg.status}
                  </span>
                </div>
                <p className="text-sm text-[var(--color-slate)] truncate mb-1">{msg.subject}</p>
                <p className="text-xs text-[var(--color-fog)]">
                  {new Date(msg.createdAt).toLocaleString()}
                </p>
              </button>
            ))}
            {messages.length === 0 && (
              <div className="p-8 text-center text-[var(--color-slate)]">No messages yet</div>
            )}
          </div>
        </div>

        {/* Message Detail */}
        <div className="lg:col-span-2">
          {selectedMessage ? (
            <div className="bg-[var(--color-pure)] border-brutal p-6 space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-display text-xl font-bold text-[var(--color-void)]">
                    {selectedMessage.subject}
                  </h2>
                  <p className="text-[var(--color-slate)]">
                    From: {selectedMessage.name} &lt;{selectedMessage.email}&gt;
                  </p>
                  <p className="text-sm text-[var(--color-fog)]">
                    {new Date(selectedMessage.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className={`px-3 py-1 text-xs font-bold ${STATUS_COLORS[selectedMessage.status]}`}>
                  {selectedMessage.status}
                </span>
              </div>

              {/* Message Body */}
              <div className="bg-[var(--color-snow)] p-6 border-brutal">
                <p className="text-[var(--color-void)] whitespace-pre-wrap leading-relaxed">
                  {selectedMessage.message}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3">
                <a
                  href={`mailto:${selectedMessage.email}?subject=Re: ${selectedMessage.subject}`}
                  className="px-6 py-3 bg-[var(--color-accent)] text-[var(--color-void)] font-display font-semibold hover:translate-x-[-2px] hover:translate-y-[-2px] transition-transform"
                  style={{ boxShadow: "2px 2px 0 var(--color-void)" }}
                  onClick={() => updateStatus(selectedMessage.id, "REPLIED")}
                >
                  Reply via Email
                </a>
                <button
                  onClick={() => updateStatus(selectedMessage.id, "CLOSED")}
                  className="px-6 py-3 border-brutal text-[var(--color-void)] font-display font-semibold hover:bg-[var(--color-mist)] transition-colors"
                >
                  Mark as Closed
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-[var(--color-pure)] border-brutal p-12 text-center">
              <svg className="w-16 h-16 text-[var(--color-mist)] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <p className="text-[var(--color-slate)]">Select a message to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
