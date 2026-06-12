import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <Link href="/" className="mb-8">
        <span className="font-mono font-bold text-xl tracking-tight" style={{ fontFamily: "var(--font-space-mono)" }}>
          API<span className="text-muted-foreground">Sandbox</span>
        </span>
      </Link>
      {children}
    </div>
  );
}
