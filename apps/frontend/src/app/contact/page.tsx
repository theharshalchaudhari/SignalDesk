
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

type InquiryTopic =
  | "Product Demo"
  | "Technical Support"
  | "Integration Support"
  | "Partnership Inquiry"
  | "General Inquiry";

const TOPICS: InquiryTopic[] = [
  "Product Demo",
  "Technical Support",
  "Integration Support",
  "Partnership Inquiry",
  "General Inquiry",
];

const CITIES = [
  "Mumbai",
  "Navi Mumbai",
  "Thane",
  "Pune",
  "Pimpri",
  "Delhi",
];

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Navi Mumbai");
  const [topic, setTopic] = useState<InquiryTopic>("Product Demo");
  const [message, setMessage] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Please fill in your name, email, and message.");
      return;
    }

    if (!accepted) {
      setError("Please accept the Terms of Use & Privacy Policy to continue.");
      return;
    }

    setSubmitted(true);
  };

  return (
    <main className="relative flex min-h-dvh w-full flex-col justify-center overflow-x-clip text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[520px] opacity-65 blur-3xl dark:opacity-85"
        style={{
          background:
            "radial-gradient(ellipse at 55% 8%, rgba(59,91,255,0.24) 0%, rgba(30,52,168,0.12) 48%, transparent 75%)",
        }}
      />

      <div className="w-full px-5 pt-28 pb-16 sm:px-10 lg:px-16 lg:pt-36 lg:pb-20">
        {submitted ? (
          <div className="w-full space-y-6 py-12">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary/20 text-secondary ring-1 ring-secondary/50">
              <CheckCircle2 className="h-6 w-6" />
            </div>

            <div className="space-y-2">
              <h1 className="text-4xl font-normal tracking-tight text-foreground sm:text-6xl">
                Message prepared
              </h1>

              <p className="text-base leading-relaxed text-muted-foreground sm:text-xl">
                Thanks,{" "}
                <span className="font-medium text-foreground">{name}</span>.
                Your inquiry about{" "}
                <span className="font-medium text-foreground">{topic}</span>{" "}
                has been validated locally.
                <br />
                The contact submission service is not connected yet.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setMessage("");
              }}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <span>Send another message</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex min-h-[calc(100dvh-11rem)] w-full flex-col justify-between gap-10"
            noValidate
          >
            <div className="space-y-10">
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-border/60 pb-6">
                <h1 className="text-4xl font-normal tracking-tight text-foreground sm:text-6xl lg:text-7xl">
                  Contact SignalDesk
                </h1>

                <span className="text-xs text-muted-foreground sm:text-sm">
                  * Required fields
                </span>
              </div>

              <div className="grid w-full grid-cols-1 gap-x-12 gap-y-9 sm:grid-cols-2 lg:gap-x-16">
                <label className="block">
                  <span className="text-xs font-medium tracking-wide text-muted-foreground sm:text-sm">
                    Name *
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="mt-2.5 w-full border-b border-border/80 bg-transparent pb-3.5 text-base text-foreground placeholder:text-muted-foreground/55 transition-colors focus:border-primary focus:outline-none sm:text-lg"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium tracking-wide text-muted-foreground sm:text-sm">
                    Email *
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-2.5 w-full border-b border-border/80 bg-transparent pb-3.5 text-base text-foreground placeholder:text-muted-foreground/55 transition-colors focus:border-primary focus:outline-none sm:text-lg"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium tracking-wide text-muted-foreground sm:text-sm">
                    Phone / WhatsApp
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="mt-2.5 w-full border-b border-border/80 bg-transparent pb-3.5 text-base text-foreground placeholder:text-muted-foreground/55 transition-colors focus:border-primary focus:outline-none sm:text-lg"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium tracking-wide text-muted-foreground sm:text-sm">
                    Location
                  </span>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-2.5 w-full border-b border-border/80 bg-transparent pb-3.5 text-base text-foreground transition-colors focus:border-primary focus:outline-none sm:text-lg"
                  >
                    {CITIES.map((c) => (
                      <option
                        key={c}
                        value={c}
                        className="bg-card text-foreground"
                      >
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="space-y-3.5">
                <span className="block text-xs font-medium tracking-wide text-muted-foreground sm:text-sm">
                  What can we help you with?
                </span>

                <div className="flex flex-wrap gap-3">
                  {TOPICS.map((item) => {
                    const active = topic === item;

                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setTopic(item)}
                        className={`rounded-full border px-5 py-2 text-xs font-medium transition-all sm:text-sm ${
                          active
                            ? "border-primary bg-primary text-primary-foreground shadow-[0_6px_24px_-6px_rgba(59,91,255,0.8)]"
                            : "border-border/70 bg-transparent text-foreground/75 hover:border-primary/55 hover:text-foreground"
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="block">
                <span className="text-xs font-medium tracking-wide text-muted-foreground sm:text-sm">
                  Message *
                </span>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your application, monitoring requirements, integrations, or the issue you need help with..."
                  className="mt-2.5 w-full resize-none border-b border-border/80 bg-transparent pb-3.5 text-base text-foreground placeholder:text-muted-foreground/55 transition-colors focus:border-primary focus:outline-none sm:text-lg"
                />
              </label>
            </div>

            <div className="space-y-6 pt-4">
              <label className="flex cursor-pointer items-center gap-3 text-sm text-muted-foreground">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(e) => setAccepted(e.target.checked)}
                  className="h-4 w-4 rounded border-border accent-primary"
                />
                <span>
                  I accept the{" "}
                  <Link
                    href="/terms"
                    className="text-foreground/85 underline underline-offset-4 hover:text-primary"
                  >
                    Terms of Use
                  </Link>{" "}
                  &amp;{" "}
                  <Link
                    href="/privacy"
                    className="text-foreground/85 underline underline-offset-4 hover:text-primary"
                  >
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>

              {error && (
                <p
                  role="alert"
                  className="text-sm font-medium text-destructive"
                >
                  {error}
                </p>
              )}

              <div>
                <button
                  type="submit"
                  className="group inline-flex h-13 items-center gap-3 rounded-full bg-primary px-8 text-base font-semibold text-primary-foreground shadow-[0_10px_30px_-8px_rgba(59,91,255,0.85)] transition-all hover:opacity-95 active:scale-[0.99]"
                >
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  <span>Send Message</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
