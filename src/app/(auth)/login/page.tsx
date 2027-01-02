"use client";

import { useEffect, useRef, useState } from "react";
import { ShieldCheck, Building2, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { signIn, useSession } from "@/lib/auth-client";

const DEMO_ACCOUNTS = [
  {
    label: "Super Admin",
    email: "admin@smartworkforce.io",
    password: "Admin@12345",
  },
  {
    label: "HR Admin",
    email: "hr@smartworkforce.io",
    password: "HrAdmin@12345",
  },
  {
    label: "Khaka Artist (Kutub)",
    email: "kutub@smartworkforce.io",
    password: "Employee@12345",
  },
];

function destinationForRole(role?: string): string {
  return role === "SUPER_ADMIN" || role === "HR_ADMIN" ? "/admin" : "/portal";
}

export default function LoginPage() {
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { data: session, isPending } = useSession();

  // If a valid session already exists, go straight to the workspace.
  useEffect(() => {
    if (isPending || !session?.user) return;
    const role = (session.user as { role?: string }).role;
    window.location.replace(destinationForRole(role));
  }, [session, isPending]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;

    // Read the real input values (also covers browser autofill, which may not
    // trigger React state updates) so the user only enters credentials once.
    const emailValue = (emailRef.current?.value ?? email).trim().toLowerCase();
    const passwordValue = passwordRef.current?.value ?? password;
    if (!emailValue || !passwordValue) {
      toast.error("Enter your email and password");
      return;
    }

    setLoading(true);
    try {
      const res = await signIn.email({
        email: emailValue,
        password: passwordValue,
      });
      if (res.error) {
        toast.error(res.error.message || "Invalid email or password");
        setLoading(false);
        return;
      }

      toast.success("Signed in to amer-porichoi");
      const role = (res.data?.user as { role?: string } | undefined)?.role;
      // Hard navigation so the fresh session cookie is available immediately.
      window.location.replace(destinationForRole(role));
    } catch {
      toast.error("Unable to connect to authentication server");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[hsl(var(--background))]">
      <div className="hidden lg:flex flex-col justify-between bg-[#0F294A] text-white p-12">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white/15 flex items-center justify-center font-bold text-lg">
            AP
          </div>
          <div>
            <p className="font-semibold text-lg leading-none">amer-porichoi</p>
            <p className="text-xs text-blue-200 mt-1">Embroidery &amp; Fashion Design HRMS</p>
          </div>
        </div>

        <div className="space-y-6 max-w-md">
          <h1 className="text-4xl font-bold leading-tight">
            Khaka Studio, Embroidery &amp; Fashion Payroll.
          </h1>
          <p className="text-sm text-blue-100 leading-relaxed">
            Manage khaka artists, embroidery production teams, fashion collections,
            server-verified shift attendance, overtime approvals, dual-method payroll,
            and employee self-service with strict role-based privacy.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="rounded-xl bg-white/10 p-4">
              <ShieldCheck className="h-5 w-5 text-blue-200 mb-2" />
              <p className="text-sm font-semibold">Khaka & Fashion Teams</p>
              <p className="text-xs text-blue-200 mt-1">
                Sketchers, khaka artists & embroidery production staff
              </p>
            </div>
            <div className="rounded-xl bg-white/10 p-4">
              <Building2 className="h-5 w-5 text-blue-200 mb-2" />
              <p className="text-sm font-semibold">Dual Payroll Engine</p>
              <p className="text-xs text-blue-200 mt-1">
                Present-day & configurable late deduction policies
              </p>
            </div>
          </div>
        </div>

        <p className="text-xs text-blue-200">
          &copy; {new Date().getFullYear()} amer-porichoi Embroidery HRMS. All rights reserved.
        </p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <Card className="w-full max-w-md border-[hsl(var(--border))] shadow-sm">
          <CardHeader className="space-y-1">
            <div className="flex items-center gap-2 lg:hidden mb-2">
              <div className="h-8 w-8 rounded-lg bg-[#0F294A] text-white font-bold flex items-center justify-center text-sm">
                AP
              </div>
              <span className="font-semibold">amer-porichoi</span>
            </div>
            <CardTitle className="text-2xl">Sign in</CardTitle>
            <CardDescription>
              Access your Admin workspace or Employee Self-Service portal
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <form onSubmit={handleLogin} className="space-y-4" autoComplete="on">
              <div className="space-y-1.5">
                <Label htmlFor="email">Work Email (Login ID)</Label>
                <div className="relative">
                  <Mail className="h-4 w-4 absolute left-3 top-2.5 text-[hsl(var(--muted-foreground))]" />
                  <Input
                    ref={emailRef}
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="name@company.com"
                    className="pl-9"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="h-4 w-4 absolute left-3 top-2.5 text-[hsl(var(--muted-foreground))]" />
                  <PasswordInput
                    ref={passwordRef}
                    id="password"
                    name="password"
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="pl-9"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <div className="border-t border-[hsl(var(--border))] pt-4">
              <p className="text-xs font-medium text-[hsl(var(--muted-foreground))] mb-2">
                Quick Demo Credentials (after seeding):
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <Button
                    key={acc.email}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-xs"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword(acc.password);
                    }}
                  >
                    {acc.label}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
