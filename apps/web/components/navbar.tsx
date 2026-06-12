"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuthStore } from "@/store/auth";
import { LogOut, User, ChevronDown } from "lucide-react";

export function Navbar() {
  const router = useRouter();
  const { user, clearAuth } = useAuthStore();

  function signOut() {
    clearAuth();
    router.push("/login");
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-border/50 bg-background/90 backdrop-blur-md h-14 flex items-center px-6">
      <div className="flex-1 flex items-center gap-6">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="h-6 w-6 rounded bg-foreground flex items-center justify-center shrink-0">
            <span className="text-background text-[10px] font-black" style={{ fontFamily: "var(--font-space-mono)" }}>A</span>
          </div>
          <span className="font-bold text-sm tracking-tight" style={{ fontFamily: "var(--font-space-mono)" }}>
            API<span className="text-muted-foreground font-normal">Sandbox</span>
          </span>
        </Link>
        <Link href="/docs" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
          Docs
        </Link>
      </div>
      {user && (
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors">
            <User className="h-3.5 w-3.5" />
            {user.name}
            <ChevronDown className="h-3 w-3 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem className="text-xs text-muted-foreground" disabled>
              {user.email}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={signOut} className="text-destructive focus:text-destructive gap-2">
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </nav>
  );
}
