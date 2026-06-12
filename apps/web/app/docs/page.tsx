"use client";
import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight, ChevronRight, Copy, Check,
  Zap, Key, Layers, Code2, Shield, SlidersHorizontal,
  BookOpen, Terminal, AlertCircle
} from "lucide-react";

// ── tiny inline copy button ──────────────────────────────────────────────────
function InlineCopy({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
      className="ml-2 inline-flex items-center justify-center h-5 w-5 rounded text-muted-foreground hover:text-foreground transition-colors shrink-0"
    >
      {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
    </button>
  );
}

// ── code block ───────────────────────────────────────────────────────────────
function Code({ children, lang = "http" }: { children: string; lang?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-xl border border-border/50 bg-[#0d0d0d] overflow-hidden my-4">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border/30 bg-white/[0.02]">
        <span className="text-[10px] font-mono text-muted-foreground/50 uppercase tracking-widest">{lang}</span>
        <button
          onClick={() => { navigator.clipboard.writeText(children.trim()); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
          className="flex items-center gap-1.5 text-[10px] text-muted-foreground hover:text-foreground transition-colors"
        >
          {copied ? <><Check className="h-3 w-3 text-green-500" />Copied</> : <><Copy className="h-3 w-3" />Copy</>}
        </button>
      </div>
      <pre className="p-5 text-sm font-mono leading-relaxed overflow-x-auto text-muted-foreground">
        <code>{children.trim()}</code>
      </pre>
    </div>
  );
}

// ── method badge ─────────────────────────────────────────────────────────────
function Method({ m }: { m: string }) {
  const colors: Record<string, string> = {
    GET:    "bg-blue-500/15 text-blue-400 border-blue-500/20",
    POST:   "bg-green-500/15 text-green-400 border-green-500/20",
    PATCH:  "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
    DELETE: "bg-red-500/15 text-red-400 border-red-500/20",
  };
  return <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${colors[m]}`}>{m}</span>;
}

// ── section wrapper ───────────────────────────────────────────────────────────
function Section({ id, icon: Icon, title, children }: { id: string; icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 pb-16 border-b border-border/30 last:border-0 last:pb-0">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-8 w-8 rounded-lg bg-foreground/8 border border-border/50 flex items-center justify-center shrink-0">
          <Icon className="h-4 w-4 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      </div>
      <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
        {children}
      </div>
    </section>
  );
}

function H3({ children }: { children: React.ReactNode }) {
  return <h3 className="text-base font-semibold text-foreground mt-8 mb-2">{children}</h3>;
}

function P({ children }: { children: React.ReactNode }) {
  return <p className="leading-7">{children}</p>;
}

function Table({ rows }: { rows: [string, string, string][] }) {
  return (
    <div className="rounded-xl border border-border/50 overflow-hidden my-4">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-border/50 bg-muted/20">
            <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Field</th>
            <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Type</th>
            <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Description</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([field, type, desc], i) => (
            <tr key={i} className="border-b border-border/30 last:border-0">
              <td className="px-4 py-2.5 font-mono text-foreground/80">{field}</td>
              <td className="px-4 py-2.5 font-mono text-purple-400">{type}</td>
              <td className="px-4 py-2.5 text-muted-foreground">{desc}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── nav items ─────────────────────────────────────────────────────────────────
const NAV = [
  { id: "introduction",  icon: BookOpen,         label: "Introduction" },
  { id: "quickstart",    icon: Zap,              label: "Quickstart" },
  { id: "authentication",icon: Key,              label: "Authentication" },
  { id: "projects",      icon: Layers,           label: "Projects" },
  { id: "schema",        icon: Code2,            label: "Schema & Field Types" },
  { id: "mock-api",      icon: Terminal,         label: "Mock API" },
  { id: "simulation",    icon: SlidersHorizontal,label: "Behavior Simulation" },
  { id: "errors",        icon: AlertCircle,      label: "Errors & Status Codes" },
];

const FIELD_TYPES: [string, string, string][] = [
  ["uuid",      "string", "RFC-4122 UUID v4"],
  ["string",    "string", "Random word or sentence"],
  ["number",    "number", "Random float (use min/max to constrain)"],
  ["boolean",   "boolean","true or false"],
  ["date",      "string", "ISO-8601 date. Use past: true or future: true"],
  ["email",     "string", "Realistic email address"],
  ["url",       "string", "Random HTTPS URL"],
  ["phone",     "string", "International phone number"],
  ["fullName",  "string", "First + last name"],
  ["firstName", "string", "First name only"],
  ["lastName",  "string", "Last name only"],
  ["address",   "string", "Street address"],
  ["city",      "string", "City name"],
  ["country",   "string", "Country name"],
  ["zipCode",   "string", "Postal / ZIP code"],
  ["enum",      "string", "One of the values array you provide"],
];

// ─────────────────────────────────────────────────────────────────────────────
export default function DocsPage() {
  const [activeId, setActiveId] = useState("introduction");

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Top nav */}
      <nav className="sticky top-0 z-50 border-b border-border/40 bg-background/90 backdrop-blur-md h-14 flex items-center px-6 gap-4">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="h-6 w-6 rounded bg-foreground flex items-center justify-center">
            <span className="text-background text-[10px] font-black" style={{ fontFamily: "var(--font-space-mono)" }}>A</span>
          </div>
          <span className="font-bold text-sm tracking-tight" style={{ fontFamily: "var(--font-space-mono)" }}>
            API<span className="text-muted-foreground font-normal">Sandbox</span>
          </span>
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40 shrink-0" />
        <span className="text-sm text-muted-foreground">Documentation</span>
        <div className="flex-1" />
        <Link href="/register">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium hover:text-muted-foreground transition-colors">
            Get started free <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      </nav>

      <div className="flex flex-1 max-w-7xl mx-auto w-full">
        {/* Sidebar */}
        <aside className="hidden lg:flex flex-col w-60 shrink-0 sticky top-14 self-start h-[calc(100vh-3.5rem)] overflow-y-auto py-8 px-4 border-r border-border/30">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50 px-3 mb-3">On this page</p>
          <nav className="space-y-0.5">
            {NAV.map(({ id, icon: Icon, label }) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={() => setActiveId(id)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                  activeId === id
                    ? "bg-foreground/8 text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-foreground/5"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {label}
              </a>
            ))}
          </nav>

          <div className="mt-auto pt-8">
            <div className="rounded-xl border border-border/40 bg-card p-4 space-y-2">
              <p className="text-xs font-medium">Found a bug?</p>
              <p className="text-[11px] text-muted-foreground">Help us improve by reporting issues.</p>
              <a
                href="mailto:maazmuhammad713@gmail.com?subject=[APISandbox Bug]"
                className="inline-flex items-center gap-1.5 text-[11px] text-foreground/70 hover:text-foreground transition-colors underline underline-offset-4"
              >
                Send feedback
              </a>
            </div>
          </div>
        </aside>

        {/* Content */}
        <main className="flex-1 min-w-0 px-6 lg:px-12 py-10 space-y-0">

          {/* ── Introduction ─────────────────────────────── */}
          <Section id="introduction" icon={BookOpen} title="Introduction">
            <P>
              APISandbox lets you define a data schema and instantly get a fully functional REST API
              that returns realistic fake data. No servers to configure, no databases to seed —
              just a schema and a key.
            </P>
            <P>
              It&apos;s designed for frontend developers, mobile teams, and QA engineers who need
              realistic API responses without waiting for a backend to be ready.
            </P>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
              {[
                ["Instant endpoints", "Define a schema → get GET, POST, PATCH, DELETE immediately"],
                ["Realistic data", "16 field types powered by Faker.js — names, emails, UUIDs, dates and more"],
                ["Protected by API key", "Each project gets a unique key. Your endpoints aren't public by default"],
                ["Behavior simulation", "Add latency, error rates, and rate limits to stress-test your app"],
              ].map(([title, desc]) => (
                <div key={title} className="rounded-xl border border-border/50 bg-card p-4">
                  <p className="text-sm font-medium text-foreground mb-1">{title}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </Section>

          {/* ── Quickstart ───────────────────────────────── */}
          <Section id="quickstart" icon={Zap} title="Quickstart">
            <P>Get a live mock API in under two minutes.</P>

            <H3>Step 1 — Create an account</H3>
            <P>
              <Link href="/register" className="text-foreground underline underline-offset-4 hover:text-muted-foreground">
                Register here
              </Link>
              {" "}— free, no credit card. After registering you&apos;ll receive a JWT token.
              Include it as a Bearer token on all authenticated requests.
            </P>

            <H3>Step 2 — Create a project</H3>
            <Code lang="http">{`
POST /api/projects
Authorization: Bearer <your-jwt>
Content-Type: application/json

{
  "name": "Blog API",
  "schema": {
    "resources": [
      {
        "name": "Post",
        "fields": [
          { "name": "id",      "type": "uuid"     },
          { "name": "title",   "type": "string"   },
          { "name": "author",  "type": "fullName" },
          { "name": "email",   "type": "email"    },
          { "name": "views",   "type": "number", "min": 0, "max": 50000 },
          { "name": "published", "type": "date", "past": true }
        ]
      }
    ]
  }
}
            `}</Code>
            <P>The response includes your project&apos;s <code className="text-foreground/80 bg-muted/40 px-1.5 py-0.5 rounded text-xs font-mono">apiKey</code> — save it.</P>

            <H3>Step 3 — Hit your mock endpoint</H3>
            <Code lang="bash">{`
curl https://your-domain.com/api/mock/Post \\
  -H "x-api-key: mk_your_api_key_here"
            `}</Code>
            <P>That&apos;s it. You&apos;ll get back 10 realistic Post objects, paginated, ready to use.</P>
          </Section>

          {/* ── Authentication ───────────────────────────── */}
          <Section id="authentication" icon={Key} title="Authentication">
            <P>APISandbox uses two separate authentication mechanisms depending on what you&apos;re doing.</P>

            <H3>Account JWT — managing projects</H3>
            <P>
              When you register or log in, you receive a JWT. Pass it in the
              {" "}<code className="text-foreground/80 bg-muted/40 px-1.5 py-0.5 rounded text-xs font-mono">Authorization</code>{" "}
              header for all project management endpoints.
            </P>
            <Code lang="http">{`
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
            `}</Code>

            <H3>API Key — hitting mock endpoints</H3>
            <P>
              Each project has a unique API key prefixed with <code className="text-foreground/80 bg-muted/40 px-1.5 py-0.5 rounded text-xs font-mono">mk_</code>.
              Pass it in the <code className="text-foreground/80 bg-muted/40 px-1.5 py-0.5 rounded text-xs font-mono">x-api-key</code> header
              when calling your mock API.
            </P>
            <Code lang="http">{`
x-api-key: mk_dc5b76a51844467598f37379e8ce371eda758bbee09b8abe1badc18410fa2451
            `}</Code>

            <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4 flex gap-3 mt-4">
              <AlertCircle className="h-4 w-4 text-yellow-400 shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                Keep your API key secret. Anyone with it can read and write data on your mock endpoints.
                If you expose it, delete the project and create a new one.
              </p>
            </div>

            <H3>Register</H3>
            <Code lang="http">{`
POST /api/auth/register
Content-Type: application/json

{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "minimum8chars"
}

// Response
{
  "success": true,
  "data": {
    "token": "<jwt>",
    "user": { "id": "...", "name": "Jane Doe", "email": "jane@example.com", "role": "user" }
  }
}
            `}</Code>

            <H3>Login</H3>
            <Code lang="http">{`
POST /api/auth/login
Content-Type: application/json

{
  "email": "jane@example.com",
  "password": "minimum8chars"
}
            `}</Code>
          </Section>

          {/* ── Projects ─────────────────────────────────── */}
          <Section id="projects" icon={Layers} title="Projects">
            <P>
              A project is a container that holds a schema and generates a unique API key.
              You can have multiple projects — each is completely isolated.
            </P>

            <H3>List projects</H3>
            <Code lang="http">{`
GET /api/projects
Authorization: Bearer <jwt>
            `}</Code>

            <H3>Create project</H3>
            <Code lang="http">{`
POST /api/projects
Authorization: Bearer <jwt>
Content-Type: application/json

{
  "name": "My API",
  "description": "Optional description",
  "schema": { "resources": [...] }
}
            `}</Code>

            <H3>Get single project</H3>
            <Code lang="http">{`
GET /api/projects/:id
Authorization: Bearer <jwt>
            `}</Code>

            <H3>Update project</H3>
            <Code lang="http">{`
PATCH /api/projects/:id
Authorization: Bearer <jwt>
Content-Type: application/json

{
  "name": "Renamed API",
  "status": "paused"
}
            `}</Code>
            <P>Valid statuses: <code className="text-foreground/80 bg-muted/40 px-1 py-0.5 rounded text-xs font-mono">active</code> · <code className="text-foreground/80 bg-muted/40 px-1 py-0.5 rounded text-xs font-mono">paused</code> · <code className="text-foreground/80 bg-muted/40 px-1 py-0.5 rounded text-xs font-mono">archived</code>. Paused projects return <code className="text-foreground/80 bg-muted/40 px-1 py-0.5 rounded text-xs font-mono">403</code> on mock requests.</P>

            <H3>Delete project</H3>
            <Code lang="http">{`
DELETE /api/projects/:id
Authorization: Bearer <jwt>
            `}</Code>
          </Section>

          {/* ── Schema ───────────────────────────────────── */}
          <Section id="schema" icon={Code2} title="Schema & Field Types">
            <P>
              The schema defines what resources exist and what fields each record contains.
              It&apos;s a JSON object with a <code className="text-foreground/80 bg-muted/40 px-1.5 py-0.5 rounded text-xs font-mono">resources</code> array.
            </P>

            <H3>Schema structure</H3>
            <Code lang="json">{`
{
  "resources": [
    {
      "name": "User",          // PascalCase, required
      "fields": [...],         // array of FieldDefinition
      "behavior": {            // optional — see Behavior Simulation
        "latency":   { "min": 100, "max": 400 },
        "errorRate": 0.05,
        "rateLimit": 60
      }
    }
  ]
}
            `}</Code>

            <H3>Field definition</H3>
            <Table rows={[
              ["name",       "string",  "Field name in the generated record"],
              ["type",       "string",  "One of the 16 field types below"],
              ["required",   "boolean", "Defaults to true"],
              ["min",        "number",  "Minimum value (for number) or min length (for string)"],
              ["max",        "number",  "Maximum value (for number) or max length (for string)"],
              ["past",       "boolean", "Date only — generate a past date"],
              ["future",     "boolean", "Date only — generate a future date"],
              ["values",     "string[]","Enum only — list of allowed values"],
              ["relationTo", "string",  "Reference another resource by name"],
            ]} />

            <H3>Available field types</H3>
            <div className="rounded-xl border border-border/50 overflow-hidden my-4">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border/50 bg-muted/20">
                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Type</th>
                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Output</th>
                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {FIELD_TYPES.map(([type, output, notes]) => (
                    <tr key={type} className="border-b border-border/30 last:border-0 hover:bg-muted/10">
                      <td className="px-4 py-2.5 font-mono text-purple-400">{type}</td>
                      <td className="px-4 py-2.5 font-mono text-blue-400/80">{output}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <H3>Example — full schema</H3>
            <Code lang="json">{`
{
  "resources": [
    {
      "name": "User",
      "fields": [
        { "name": "id",        "type": "uuid"      },
        { "name": "name",      "type": "fullName"  },
        { "name": "email",     "type": "email"     },
        { "name": "city",      "type": "city"      },
        { "name": "role",      "type": "enum",     "values": ["admin", "editor", "viewer"] },
        { "name": "createdAt", "type": "date",     "past": true }
      ]
    },
    {
      "name": "Post",
      "fields": [
        { "name": "id",        "type": "uuid"      },
        { "name": "title",     "type": "string"    },
        { "name": "authorId",  "type": "uuid",     "relationTo": "User" },
        { "name": "views",     "type": "number",   "min": 0, "max": 100000 },
        { "name": "published", "type": "boolean"   }
      ]
    }
  ]
}
            `}</Code>
          </Section>

          {/* ── Mock API ─────────────────────────────────── */}
          <Section id="mock-api" icon={Terminal} title="Mock API">
            <P>
              Every resource in your schema gets five endpoints automatically.
              Replace <code className="text-foreground/80 bg-muted/40 px-1.5 py-0.5 rounded text-xs font-mono">{"{Resource}"}</code> with
              your resource name (e.g. <code className="text-foreground/80 bg-muted/40 px-1.5 py-0.5 rounded text-xs font-mono">User</code>, <code className="text-foreground/80 bg-muted/40 px-1.5 py-0.5 rounded text-xs font-mono">Post</code>).
            </P>

            <div className="rounded-xl border border-border/50 overflow-hidden my-4">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border/50 bg-muted/20">
                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground w-20">Method</th>
                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Endpoint</th>
                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["GET",    "/api/mock/{Resource}",     "List records (paginated)"],
                    ["GET",    "/api/mock/{Resource}/{id}", "Get a single record by ID"],
                    ["POST",   "/api/mock/{Resource}",     "Create a new record"],
                    ["PATCH",  "/api/mock/{Resource}/{id}", "Update a record"],
                    ["DELETE", "/api/mock/{Resource}/{id}", "Delete a record"],
                  ].map(([method, path, action]) => (
                    <tr key={path+method} className="border-b border-border/30 last:border-0">
                      <td className="px-4 py-2.5"><Method m={method} /></td>
                      <td className="px-4 py-2.5 font-mono text-muted-foreground">{path}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{action}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <H3>List — pagination & sorting</H3>
            <P>The list endpoint supports these query parameters:</P>
            <Table rows={[
              ["page",      "number", "Page number. Default: 1"],
              ["limit",     "number", "Records per page. Default: 10, max: 100"],
              ["sortBy",    "string", "Field name to sort by"],
              ["sortOrder", "string", "asc or desc. Default: asc"],
            ]} />
            <Code lang="bash">{`
curl "/api/mock/User?page=2&limit=5&sortBy=name&sortOrder=asc" \\
  -H "x-api-key: mk_..."

// Response
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 2,
    "limit": 5,
    "total": 20,
    "totalPages": 4
  }
}
            `}</Code>

            <H3>Create a record</H3>
            <Code lang="http">{`
POST /api/mock/User
x-api-key: mk_...
Content-Type: application/json

{
  "name": "Alice",
  "email": "alice@example.com"
}

// Response 201
{
  "success": true,
  "data": { "id": "abc-123", "name": "Alice", "email": "alice@example.com", ... }
}
            `}</Code>

            <H3>Update a record</H3>
            <Code lang="http">{`
PATCH /api/mock/User/abc-123
x-api-key: mk_...
Content-Type: application/json

{ "name": "Alice Updated" }
            `}</Code>

            <H3>Delete a record</H3>
            <Code lang="http">{`
DELETE /api/mock/User/abc-123
x-api-key: mk_...

// Response
{ "success": true, "data": { "deleted": true } }
            `}</Code>
          </Section>

          {/* ── Simulation ───────────────────────────────── */}
          <Section id="simulation" icon={SlidersHorizontal} title="Behavior Simulation">
            <P>
              Add a <code className="text-foreground/80 bg-muted/40 px-1.5 py-0.5 rounded text-xs font-mono">behavior</code> object
              to any resource to simulate real-world API conditions — useful for testing loading states,
              retry logic, and rate-limit handling in your frontend.
            </P>

            <Table rows={[
              ["latency.min", "number", "Minimum delay in milliseconds before responding"],
              ["latency.max", "number", "Maximum delay in milliseconds (random between min–max)"],
              ["errorRate",   "number", "0.0–1.0. Fraction of requests that return a 500 error"],
              ["rateLimit",   "number", "Max requests per minute. Returns 429 when exceeded"],
            ]} />

            <H3>Example</H3>
            <Code lang="json">{`
{
  "name": "SlowService",
  "fields": [...],
  "behavior": {
    "latency":   { "min": 800, "max": 2000 },
    "errorRate": 0.1,
    "rateLimit": 30
  }
}
            `}</Code>
            <P>
              With this config, every request waits 800–2000ms, 10% of requests randomly return a
              <code className="text-foreground/80 bg-muted/40 px-1 py-0.5 rounded text-xs font-mono"> 500</code>, and
              once a client exceeds 30 requests per minute it gets a
              <code className="text-foreground/80 bg-muted/40 px-1 py-0.5 rounded text-xs font-mono"> 429 Too Many Requests</code>.
            </P>

            <div className="rounded-xl border border-border/50 bg-card p-5 mt-4">
              <p className="text-xs font-semibold text-foreground mb-2">When to use this</p>
              <ul className="space-y-1.5 text-xs text-muted-foreground list-none">
                {[
                  "Test skeleton loaders and suspense boundaries with artificial latency",
                  "Verify your app retries correctly after intermittent 500s",
                  "Confirm your UI handles 429 rate-limit responses gracefully",
                  "Simulate slow mobile network conditions (800ms+)",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-green-400 mt-0.5">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Section>

          {/* ── Errors ───────────────────────────────────── */}
          <Section id="errors" icon={AlertCircle} title="Errors & Status Codes">
            <P>All errors follow a consistent shape:</P>
            <Code lang="json">{`
{
  "success": false,
  "error":   "ERROR_CODE",
  "message": "Human-readable description",
  "details": ["optional array of validation messages"]
}
            `}</Code>

            <H3>HTTP status codes</H3>
            <div className="rounded-xl border border-border/50 overflow-hidden my-4">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border/50 bg-muted/20">
                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground w-16">Status</th>
                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground w-40">Code</th>
                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">When</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["200", "—",                   "Success"],
                    ["201", "—",                   "Record created"],
                    ["400", "VALIDATION_ERROR",    "Missing or invalid request fields"],
                    ["401", "UNAUTHORIZED",        "No or invalid JWT token"],
                    ["403", "FORBIDDEN",           "JWT valid but project is paused/archived, or wrong owner"],
                    ["404", "NOT_FOUND",           "Project or record does not exist"],
                    ["422", "INVALID_SCHEMA",      "Schema validation failed (e.g. non-PascalCase resource name)"],
                    ["429", "RATE_LIMIT_EXCEEDED", "Resource rateLimit exceeded"],
                    ["500", "INTERNAL_ERROR",      "Simulated error (errorRate) or unexpected server error"],
                    ["503", "INVALID_API_KEY",     "x-api-key missing or not found"],
                  ].map(([status, code, when]) => (
                    <tr key={status+code} className="border-b border-border/30 last:border-0">
                      <td className={`px-4 py-2.5 font-mono font-bold ${
                        status.startsWith("2") ? "text-green-400" :
                        status.startsWith("4") || status.startsWith("5") ? "text-red-400" : "text-muted-foreground"
                      }`}>{status}</td>
                      <td className="px-4 py-2.5 font-mono text-yellow-400/80 text-[11px]">{code || "—"}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{when}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <H3>Schema validation rules</H3>
            <ul className="space-y-2 text-xs text-muted-foreground mt-2">
              {[
                "Resource names must be PascalCase (e.g. User, BlogPost, OrderItem)",
                "Field names must be unique within a resource",
                "enum fields must include a non-empty values array",
                "number fields: min must be less than max when both are provided",
                "relationTo must reference a resource name that exists in the same schema",
              ].map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <span className="text-yellow-400 shrink-0 mt-0.5">›</span>
                  {rule}
                </li>
              ))}
            </ul>
          </Section>

          {/* bottom CTA */}
          <div className="pt-16 pb-8 flex flex-col sm:flex-row items-center gap-4 justify-between border-t border-border/30">
            <div>
              <p className="font-semibold text-sm">Ready to start?</p>
              <p className="text-xs text-muted-foreground mt-0.5">Free account, no credit card.</p>
            </div>
            <div className="flex items-center gap-3">
              <a href="mailto:maazmuhammad713@gmail.com" className="text-xs text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4">
                Questions? Email us
              </a>
              <Link href="/register">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-foreground text-background px-5 py-2.5 text-sm font-semibold hover:bg-foreground/90 transition-colors">
                  Get started free <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
