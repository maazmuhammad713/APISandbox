"use client";
import { useState } from "react";
import Link from "next/link";
import { TerminalBackground } from "@/components/terminal-background";
import { ArrowRight, Check, Minus, Bug, Mail, ExternalLink, AlertTriangle, CheckCircle2, Zap, Shield, Code2, Layers, SlidersHorizontal, Key } from "lucide-react";

const SM = { fontFamily: "var(--font-space-mono)" } as const;

const FEEDBACK_EMAIL = "maazmuhammad713@gmail.com";
type FeedbackType = "bug" | "feature" | "other";

// ── tiny reusables ────────────────────────────────────────────────────────────
function GreenDot() {
  return <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#4ade80]" />;
}
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4ade80] mb-3" style={SM}>
      {children}
    </p>
  );
}
function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4 leading-tight" style={SM}>
      {children}
    </h2>
  );
}

// ── pricing data ──────────────────────────────────────────────────────────────
const PLANS = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    tag: "Current plan during beta",
    tagColor: "text-[#4ade80] bg-[#4ade80]/10 border-[#4ade80]/20",
    highlight: false,
    features: [
      "3 projects",
      "20 records per resource",
      "5 resources per project",
      "All 16 field types",
      "Full CRUD endpoints",
      "Pagination & sorting",
      "API Explorer",
      "Community support",
    ],
    cta: "Get started free",
    ctaLink: "/register",
  },
  {
    name: "Pro",
    price: "$9",
    period: "/ month",
    tag: "Coming soon",
    tagColor: "text-muted-foreground bg-muted border-border",
    highlight: true,
    features: [
      "Unlimited projects",
      "1,000 records per resource",
      "Unlimited resources",
      "Behavior simulation",
      "Rate limiting per resource",
      "Latency & error simulation",
      "Priority support",
      "API key rotation",
    ],
    cta: "Notify me",
    ctaLink: `mailto:${FEEDBACK_EMAIL}?subject=APISandbox Pro Waitlist`,
  },
  {
    name: "Team",
    price: "$29",
    period: "/ month",
    tag: "Coming soon",
    tagColor: "text-muted-foreground bg-muted border-border",
    highlight: false,
    features: [
      "Everything in Pro",
      "5 team members",
      "Shared projects",
      "Audit logs",
      "Custom base URLs",
      "99.9% uptime SLA",
      "Dedicated support",
      "SSO (coming)",
    ],
    cta: "Notify me",
    ctaLink: `mailto:${FEEDBACK_EMAIL}?subject=APISandbox Team Waitlist`,
  },
];

// ── comparison table data ─────────────────────────────────────────────────────
const COMPARE_ROWS: [string, string | boolean, string | boolean, string | boolean][] = [
  // [feature, free, pro, team]
  ["Projects",                   "3",         "Unlimited",  "Unlimited"],
  ["Resources per project",      "5",         "Unlimited",  "Unlimited"],
  ["Records per resource",       "20",        "1,000",      "1,000"],
  ["Field types",                "All 16",    "All 16",     "All 16"],
  ["CRUD endpoints",             true,        true,         true],
  ["Pagination & sorting",       true,        true,         true],
  ["API Explorer",               true,        true,         true],
  ["Behavior simulation",        false,       true,         true],
  ["Latency simulation",         false,       true,         true],
  ["Error rate simulation",      false,       true,         true],
  ["Rate limiting",              false,       true,         true],
  ["API key rotation",           false,       true,         true],
  ["Team members",               false,       false,        "5"],
  ["Shared projects",            false,       false,        true],
  ["Custom base URLs",           false,       false,        true],
  ["Audit logs",                 false,       false,        true],
  ["Support",                    "Community", "Priority",   "Dedicated"],
  ["SLA",                        false,       false,        "99.9%"],
];

// ── limits table ──────────────────────────────────────────────────────────────
const LIMITS = [
  { label: "Default page size",     value: "10 records" },
  { label: "Max page size",         value: "100 records" },
  { label: "Max request body",      value: "1 MB" },
  { label: "JWT expiry",            value: "7 days" },
  { label: "API key format",        value: "mk_ + 64 hex chars" },
  { label: "Resource name format",  value: "PascalCase" },
  { label: "Field types available", value: "16" },
  { label: "Rate limit header",     value: "x-api-key" },
  { label: "Cache TTL (Redis)",     value: "5 minutes" },
  { label: "Supported methods",     value: "GET POST PATCH DELETE" },
];

function CellValue({ v }: { v: string | boolean }) {
  if (v === true)  return <Check className="h-4 w-4 text-[#4ade80] mx-auto" />;
  if (v === false) return <Minus className="h-3.5 w-3.5 text-muted-foreground/30 mx-auto" />;
  return <span className="text-xs text-foreground/80">{v}</span>;
}

// ─────────────────────────────────────────────────────────────────────────────
export default function LandingPage() {
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackType, setFeedbackType] = useState<FeedbackType>("bug");
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackName, setFeedbackName] = useState("");
  const [sent, setSent] = useState(false);

  function submitFeedback(e: React.FormEvent) {
    e.preventDefault();
    const subject = encodeURIComponent(`[APISandbox ${feedbackType.toUpperCase()}] ${feedbackName || "Anonymous"}`);
    const body = encodeURIComponent(`Type: ${feedbackType}\nFrom: ${feedbackName || "Anonymous"}\n\n${feedbackText}`);
    window.open(`mailto:${FEEDBACK_EMAIL}?subject=${subject}&body=${body}`);
    setSent(true);
    setTimeout(() => { setFeedbackOpen(false); setSent(false); setFeedbackText(""); setFeedbackName(""); }, 2000);
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#080808] text-foreground">

      {/* ── Beta banner ───────────────────────────────────────────── */}
      <div className="border-b border-[#4ade80]/15 bg-[#4ade80]/5 py-2 px-4 text-center">
        <span className="text-xs flex items-center justify-center gap-2 text-[#4ade80]/80">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span style={SM}>
            BETA RELEASE —{" "}
            <button onClick={() => setFeedbackOpen(true)} className="underline underline-offset-4 hover:text-[#4ade80] transition-colors">
              report issues or send feedback
            </button>
          </span>
        </span>
      </div>

      {/* ── Nav ───────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 border-b border-border bg-[#080808]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-8 min-w-0">
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <div className="h-6 w-6 rounded bg-[#4ade80] flex items-center justify-center shrink-0">
                <span className="text-[#080808] text-[10px] font-black" style={SM}>A</span>
              </div>
              <span className="font-bold text-sm" style={SM}>
                API<span className="text-muted-foreground font-normal">Sandbox</span>
              </span>
            </Link>
            <div className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
              <a href="#features"  className="hover:text-foreground transition-colors">Features</a>
              <a href="#pricing"   className="hover:text-foreground transition-colors">Pricing</a>
              <Link href="/docs"   className="hover:text-foreground transition-colors">Docs</Link>
              <a href="#contact"   className="hover:text-foreground transition-colors">Contact</a>
            </div>
          </div>
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <Link href="/login"    className="whitespace-nowrap text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors px-2 sm:px-3 py-1.5">Sign in</Link>
            <Link href="/register" className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs sm:text-sm font-medium bg-[#4ade80] text-[#080808] px-3 sm:px-4 py-1.5 rounded-lg hover:bg-[#4ade80]/90 transition-colors" style={SM}>
              Get started <ArrowRight className="hidden sm:block h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ──────────────────────────────────────────────────── */}
      <section className="relative border-b border-border overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
        <TerminalBackground />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#4ade80]/30 to-transparent" />

        <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-16">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 border border-[#4ade80]/25 bg-[#4ade80]/8 rounded-full px-3 py-1 mb-6">
              <GreenDot />
              <span className="text-[11px] text-[#4ade80]" style={SM}>EARLY BETA · FREE FOREVER</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black leading-[1.05] tracking-tight mb-6" style={SM}>
              The easiest way to<br />
              <span className="text-muted-foreground">mock REST APIs.</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-xl leading-relaxed mb-8">
              Define a schema. Get instant CRUD endpoints with realistic fake data, API key protection,
              and behavior simulation — no servers, no setup.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link href="/register" className="inline-flex items-center gap-2 bg-[#4ade80] text-[#080808] font-bold px-6 py-3 rounded-lg hover:bg-[#4ade80]/90 transition-colors text-sm" style={SM}>
                Start for free <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/docs" className="inline-flex items-center gap-2 border border-border text-muted-foreground px-6 py-3 rounded-lg hover:border-foreground/30 hover:text-foreground transition-colors text-sm">
                Read the docs
              </Link>
            </div>
          </div>
        </div>

        {/* Stats bar */}
        <div className="relative border-t border-border">
          <div className="max-w-7xl mx-auto px-6 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              ["16",       "Field types"],
              ["5",        "Auto endpoints"],
              ["< 60s",    "Time to first API"],
              ["Free",     "No credit card"],
            ].map(([val, label]) => (
              <div key={label} className="flex items-center gap-3">
                <span className="text-xl font-black text-[#4ade80]" style={SM}>{val}</span>
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────────── */}
      <section id="features" className="border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <SectionLabel>Features</SectionLabel>
          <SectionTitle>Designed for growth</SectionTitle>
          <p className="text-muted-foreground mb-12 max-w-xl">
            Everything a frontend team, mobile developer, or QA engineer needs to prototype and test without a real backend.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
            {[
              { icon: Zap,              title: "Instant endpoints",       desc: "Define your schema and GET, POST, PATCH, DELETE are live immediately — no config, no deploy." },
              { icon: Code2,            title: "16 realistic field types", desc: "UUIDs, full names, emails, dates, addresses, phone numbers, enums and more — all Faker.js powered." },
              { icon: Layers,           title: "Full CRUD + pagination",   desc: "List, get by ID, create, update, delete. Built-in page, limit, sortBy, and sortOrder support." },
              { icon: Key,              title: "API key protection",       desc: "Every project gets a unique mk_ API key. Your endpoints aren't publicly accessible by default." },
              { icon: SlidersHorizontal,title: "Behavior simulation",      desc: "Add latency (ms), error rates (0–100%), and rate limits (req/min) per resource — test failure paths." },
              { icon: Shield,           title: "Redis-backed caching",     desc: "Project resolution is cached in Redis. Fast response times even under repeated requests." },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-[#080808] p-6 flex flex-col gap-3">
                <div className="h-8 w-8 rounded bg-[#4ade80]/10 border border-[#4ade80]/20 flex items-center justify-center">
                  <Icon className="h-4 w-4 text-[#4ade80]" />
                </div>
                <h3 className="font-bold text-sm text-foreground" style={SM}>{title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Code quickstart ───────────────────────────────────────── */}
      <section className="border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <div>
            <SectionLabel>Quickstart</SectionLabel>
            <SectionTitle>Two requests.<br />That&apos;s all it takes.</SectionTitle>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              Register, create a project with your schema, and immediately hit your mock endpoints.
              No CLI tools, no yaml, no waiting.
            </p>
            <ul className="space-y-3">
              {[
                "POST /api/auth/register — get your JWT",
                "POST /api/projects — define schema, get API key",
                "GET /api/mock/{Resource} — instant fake data",
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-sm">
                  <span className="h-5 w-5 rounded border border-[#4ade80]/30 bg-[#4ade80]/10 text-[#4ade80] text-[10px] flex items-center justify-center shrink-0 mt-0.5 font-bold" style={SM}>{i + 1}</span>
                  <code className="text-muted-foreground text-xs font-mono">{step}</code>
                </li>
              ))}
            </ul>
            <Link href="/docs" className="inline-flex items-center gap-2 mt-6 text-sm text-[#4ade80] hover:text-[#4ade80]/80 transition-colors">
              Full documentation <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-xl border border-border bg-[#0d0d0d] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-[#111]">
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-red-500/60" />
                <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/60" />
                <div className="h-2.5 w-2.5 rounded-full bg-green-500/60" />
              </div>
              <span className="text-[10px] font-mono text-muted-foreground">quickstart.http</span>
              <div className="w-12" />
            </div>
            <pre className="p-5 text-xs font-mono text-muted-foreground leading-loose overflow-x-auto">{`# 1. Create a project
POST /api/projects
Authorization: Bearer <jwt>

{
  "name": "Blog API",
  "schema": {
    "resources": [{
      "name": "Post",
      "fields": [
        { "name": "id",     "type": "uuid"     },
        { "name": "title",  "type": "string"   },
        { "name": "author", "type": "fullName" },
        { "name": "views",  "type": "number",
          "min": 0, "max": 50000 }
      ]
    }]
  }
}

# 2. Get fake data instantly
GET /api/mock/Post
x-api-key: mk_abc123...

# → 10 realistic Post records, paginated`}</pre>
          </div>
        </div>
      </section>

      {/* ── Pricing ───────────────────────────────────────────────── */}
      <section id="pricing" className="border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <SectionLabel>Pricing</SectionLabel>
          <SectionTitle>Start free. Scale when ready.</SectionTitle>
          <p className="text-muted-foreground mb-10 max-w-xl">
            Free forever during beta. Paid tiers unlock higher limits and advanced features — coming soon.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-16">
            {PLANS.map((plan) => (
              <div key={plan.name} className={`rounded-xl border flex flex-col p-6 ${plan.highlight ? "border-[#4ade80]/40 bg-[#4ade80]/5" : "border-border bg-[#0d0d0d]"}`}>
                <div className="flex items-start justify-between mb-4">
                  <h3 className="font-bold text-base" style={SM}>{plan.name}</h3>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${plan.tagColor}`} style={SM}>
                    {plan.tag}
                  </span>
                </div>

                <div className="mb-6">
                  <span className="text-3xl font-black" style={SM}>{plan.price}</span>
                  <span className="text-sm text-muted-foreground ml-1">{plan.period}</span>
                </div>

                <ul className="space-y-2.5 mb-8 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-xs text-muted-foreground">
                      <Check className={`h-3.5 w-3.5 shrink-0 ${plan.highlight ? "text-[#4ade80]" : "text-foreground/40"}`} />
                      {f}
                    </li>
                  ))}
                </ul>

                <a
                  href={plan.ctaLink}
                  className={`text-center text-sm font-bold py-2.5 rounded-lg transition-colors ${
                    plan.highlight
                      ? "bg-[#4ade80] text-[#080808] hover:bg-[#4ade80]/90"
                      : "border border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                  }`}
                  style={SM}
                >
                  {plan.cta}
                </a>
              </div>
            ))}
          </div>

          {/* Comparison table */}
          <div>
            <h3 className="font-bold text-sm mb-4 text-muted-foreground uppercase tracking-widest" style={SM}>Full comparison</h3>
            <div className="rounded-xl border border-border overflow-hidden">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border bg-[#111]">
                    <th className="text-left px-5 py-3 text-muted-foreground font-medium w-1/2">Feature</th>
                    {PLANS.map((p) => (
                      <th key={p.name} className="px-5 py-3 text-center font-bold" style={SM}>
                        <span className={p.highlight ? "text-[#4ade80]" : "text-foreground/70"}>{p.name}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARE_ROWS.map(([feature, free, pro, team], i) => (
                    <tr key={feature} className={`border-b border-border/50 last:border-0 ${i % 2 === 0 ? "bg-[#080808]" : "bg-[#0a0a0a]"}`}>
                      <td className="px-5 py-2.5 text-muted-foreground">{feature}</td>
                      <td className="px-5 py-2.5 text-center"><CellValue v={free} /></td>
                      <td className="px-5 py-2.5 text-center"><CellValue v={pro} /></td>
                      <td className="px-5 py-2.5 text-center"><CellValue v={team} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* ── Limits & specs ────────────────────────────────────────── */}
      <section className="border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <SectionLabel>Specifications</SectionLabel>
          <SectionTitle>Limits &amp; defaults</SectionTitle>
          <p className="text-muted-foreground mb-8 max-w-xl">
            Technical defaults applied across all plans. Higher limits unlock with Pro.
          </p>

          <div className="rounded-xl border border-border overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border bg-[#111]">
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground uppercase tracking-wider text-[10px]" style={SM}>Parameter</th>
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground uppercase tracking-wider text-[10px]" style={SM}>Value</th>
                </tr>
              </thead>
              <tbody>
                {LIMITS.map(({ label, value }, i) => (
                  <tr key={label} className={`border-b border-border/50 last:border-0 ${i % 2 === 0 ? "" : "bg-[#0a0a0a]"}`}>
                    <td className="px-5 py-3 text-muted-foreground">{label}</td>
                    <td className="px-5 py-3 font-mono text-[#4ade80] font-medium">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── Beta notice ───────────────────────────────────────────── */}
      <section className="border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-6 flex flex-col sm:flex-row items-start sm:items-center gap-6 justify-between">
            <div className="flex items-start gap-4">
              <AlertTriangle className="h-5 w-5 text-yellow-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-sm mb-1" style={SM}>This is a test release</h3>
                <p className="text-xs text-muted-foreground leading-relaxed max-w-lg">
                  APISandbox is under active development. APIs may change, features may be incomplete, and bugs are expected.
                  Your feedback directly shapes what gets built next.
                </p>
              </div>
            </div>
            <button
              onClick={() => setFeedbackOpen(true)}
              className="shrink-0 inline-flex items-center gap-2 rounded-lg border border-yellow-500/25 bg-yellow-500/10 px-4 py-2 text-sm font-medium text-yellow-400 hover:bg-yellow-500/15 transition-colors"
              style={SM}
            >
              <Bug className="h-4 w-4" /> Send feedback
            </button>
          </div>
        </div>
      </section>

      {/* ── Contact ───────────────────────────────────────────────── */}
      <section id="contact" className="border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-16 flex flex-col sm:flex-row items-start gap-12 justify-between">
          <div className="max-w-sm">
            <SectionLabel>Contact</SectionLabel>
            <SectionTitle>Get in touch</SectionTitle>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Found a bug? Have a feature idea? Want to collaborate?
              Reach out directly — every message is read.
            </p>
          </div>
          <div className="flex flex-col gap-4 min-w-0">
            <a
              href={`mailto:${FEEDBACK_EMAIL}`}
              className="inline-flex items-center gap-3 rounded-xl border border-border bg-card px-5 py-3 text-sm font-mono hover:border-foreground/20 transition-colors"
            >
              <Mail className="h-4 w-4 text-[#4ade80] shrink-0" />
              {FEEDBACK_EMAIL}
              <ExternalLink className="h-3 w-3 text-muted-foreground/40 ml-1" />
            </a>
            <div className="flex gap-3">
              <Link href="/register" className="inline-flex items-center gap-2 bg-[#4ade80] text-[#080808] font-bold px-5 py-2.5 rounded-lg hover:bg-[#4ade80]/90 transition-colors text-sm" style={SM}>
                Start building <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                onClick={() => setFeedbackOpen(true)}
                className="inline-flex items-center gap-2 border border-border text-muted-foreground px-5 py-2.5 rounded-lg hover:border-foreground/20 hover:text-foreground transition-colors text-sm"
              >
                <Bug className="h-4 w-4" /> Report a bug
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────── */}
      <footer className="py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="h-5 w-5 rounded bg-[#4ade80] flex items-center justify-center">
              <span className="text-[#080808] text-[9px] font-black" style={SM}>A</span>
            </div>
            <span style={SM}>APISandbox</span>
            <span className="text-muted-foreground/30">·</span>
            <span>Built with Next.js, MongoDB &amp; Redis</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/docs" className="hover:text-foreground transition-colors">Docs</Link>
            <a href={`mailto:${FEEDBACK_EMAIL}`} className="hover:text-foreground transition-colors">{FEEDBACK_EMAIL}</a>
            <span className="flex items-center gap-1.5">
              <GreenDot />
              <span style={SM}>BETA</span>
            </span>
          </div>
        </div>
      </footer>

      {/* ── Feedback modal ────────────────────────────────────────── */}
      {feedbackOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setFeedbackOpen(false)} />
          <div className="relative w-full max-w-md rounded-xl border border-border bg-[#111] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-border flex items-center gap-3">
              <div className="h-7 w-7 rounded bg-[#4ade80]/10 border border-[#4ade80]/20 flex items-center justify-center">
                <Bug className="h-3.5 w-3.5 text-[#4ade80]" />
              </div>
              <div>
                <h3 className="font-bold text-sm" style={SM}>Send feedback</h3>
                <p className="text-[11px] text-muted-foreground">Goes straight to the developer</p>
              </div>
            </div>

            {sent ? (
              <div className="px-6 py-10 flex flex-col items-center gap-3 text-center">
                <CheckCircle2 className="h-10 w-10 text-[#4ade80]" />
                <p className="font-medium text-sm" style={SM}>Thanks! Opening email client…</p>
              </div>
            ) : (
              <form onSubmit={submitFeedback} className="px-6 py-5 space-y-4">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2 block" style={SM}>Type</label>
                  <div className="flex gap-2">
                    {(["bug", "feature", "other"] as FeedbackType[]).map((t) => (
                      <button key={t} type="button" onClick={() => setFeedbackType(t)}
                        className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-all capitalize ${
                          feedbackType === t
                            ? "bg-[#4ade80] text-[#080808] border-[#4ade80]"
                            : "border-border text-muted-foreground hover:border-foreground/20 hover:text-foreground"
                        }`} style={SM}>
                        {t === "bug" ? "🐛 Bug" : t === "feature" ? "✨ Feature" : "💬 Other"}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5 block" style={SM}>Name <span className="normal-case font-normal opacity-50">(optional)</span></label>
                  <input type="text" placeholder="Anonymous" value={feedbackName}
                    onChange={(e) => setFeedbackName(e.target.value)}
                    className="w-full rounded-lg bg-[#080808] border border-border px-3 py-2.5 text-sm placeholder:text-muted-foreground/30 focus:outline-none focus:border-[#4ade80]/40 transition" />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5 block" style={SM}>Message <span className="text-red-400">*</span></label>
                  <textarea required rows={4} value={feedbackText}
                    placeholder={feedbackType === "bug" ? "What happened and how to reproduce it…" : "What would you like to see?"}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    className="w-full rounded-lg bg-[#080808] border border-border px-3 py-2.5 text-sm placeholder:text-muted-foreground/30 resize-none focus:outline-none focus:border-[#4ade80]/40 transition" />
                </div>
                <div className="flex gap-2 pt-1">
                  <button type="button" onClick={() => setFeedbackOpen(false)}
                    className="flex-1 rounded-lg border border-border py-2.5 text-sm text-muted-foreground hover:bg-[#1a1a1a] transition-colors">
                    Cancel
                  </button>
                  <button type="submit"
                    className="flex-1 rounded-lg bg-[#4ade80] text-[#080808] py-2.5 text-sm font-bold hover:bg-[#4ade80]/90 transition-colors flex items-center justify-center gap-2" style={SM}>
                    <Mail className="h-3.5 w-3.5" /> Send
                  </button>
                </div>
                <p className="text-[10px] text-muted-foreground/40 text-center">Opens your email client · Sends to {FEEDBACK_EMAIL}</p>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
