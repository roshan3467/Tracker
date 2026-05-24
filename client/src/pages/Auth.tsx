import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CheckCircle2, Zap, ArrowUpRight, Star, Users, Activity, ShieldCheck } from "lucide-react";

/* ─────────────────────────────────
   Mini Dashboard Preview (below hero)
───────────────────────────────── */
function DashboardPreview() {
  const tasks = [
    { name: "Design new landing page",   initials: "RS", color: "#3b82f6", status: "done",     due: "May 28" },
    { name: "Fix authentication bug",    initials: "AM", color: "#8b5cf6", status: "progress", due: "May 26" },
    { name: "Write Q2 report",           initials: "JP", color: "#10b981", status: "pending",  due: "Jun 2"  },
    { name: "Update API documentation",  initials: "SS", color: "#f59e0b", status: "progress", due: "Jun 5"  },
    { name: "User research interviews",  initials: "LM", color: "#ef4444", status: "done",     due: "May 25" },
  ];

  return (
    <div style={{
      background: "#ffffff",
      borderRadius: 16,
      border: "1px solid #e5e7eb",
      overflow: "hidden",
      boxShadow: "0 4px 24px rgba(17,24,39,0.10)",
      width: "100%",
      maxWidth: 760,
      margin: "0 auto",
    }}>
      {/* Top bar */}
      <div style={{
        background: "#f9fafb",
        borderBottom: "1px solid #e5e7eb",
        padding: "12px 20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 9, height: 9, borderRadius: "50%", background: "#ef4444" }} />
          <div style={{ width: 9, height: 9, borderRadius: "50%", background: "#f59e0b" }} />
          <div style={{ width: 9, height: 9, borderRadius: "50%", background: "#22c55e" }} />
          <span style={{ marginLeft: 10, fontSize: 12, fontWeight: 600, color: "#111827", fontFamily: "Inter, sans-serif" }}>
            My Tasks — TaskFlow
          </span>
        </div>
        <div style={{ display: "flex", gap: -4 }}>
          {["RS", "AM", "JP"].map((i, idx) => (
            <div key={idx} style={{
              width: 24, height: 24, borderRadius: "50%",
              background: tasks[idx].color,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 9, fontWeight: 700, color: "#fff",
              fontFamily: "Inter, sans-serif",
              border: "2px solid #fff",
              marginLeft: idx > 0 ? -6 : 0,
            }}>{i}</div>
          ))}
        </div>
      </div>

      {/* Column headers */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 80px 90px 64px",
        padding: "8px 20px",
        background: "#f9fafb",
        borderBottom: "1px solid #e5e7eb",
      }}>
        {["Task", "Assignee", "Status", "Due"].map(h => (
          <span key={h} style={{
            fontSize: 10, fontWeight: 600, color: "#9ca3af",
            fontFamily: "Inter, sans-serif",
            textTransform: "uppercase", letterSpacing: "0.07em",
          }}>{h}</span>
        ))}
      </div>

      {/* Task rows */}
      {tasks.map((t, i) => (
        <div key={i} style={{
          display: "grid",
          gridTemplateColumns: "1fr 80px 90px 64px",
          padding: "11px 20px",
          alignItems: "center",
          borderBottom: i < tasks.length - 1 ? "1px solid #f3f4f6" : "none",
          transition: "background 0.1s",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 16, height: 16, borderRadius: 4,
              border: t.status === "done" ? "none" : "1.5px solid #d1d5db",
              background: t.status === "done" ? "#111827" : "transparent",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>
              {t.status === "done" && (
                <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                  <path d="M1 3.5l2.5 2.5 4.5-5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </div>
            <span style={{
              fontSize: 13, fontWeight: 500, color: t.status === "done" ? "#9ca3af" : "#111827",
              fontFamily: "Inter, sans-serif",
              textDecoration: t.status === "done" ? "line-through" : "none",
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}>
              {t.name}
            </span>
          </div>
          <div>
            <div style={{
              width: 24, height: 24, borderRadius: "50%", background: t.color,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 9, fontWeight: 700, color: "#fff", fontFamily: "Inter, sans-serif",
            }}>
              {t.initials}
            </div>
          </div>
          <div>
            <span className={
              t.status === "done" ? "tf-status-done" :
              t.status === "progress" ? "tf-status-progress" :
              "tf-status-pending"
            }>
              {t.status === "done" ? "Done" : t.status === "progress" ? "In Progress" : "Pending"}
            </span>
          </div>
          <span style={{ fontSize: 12, color: "#9ca3af", fontFamily: "Inter, sans-serif" }}>{t.due}</span>
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────
   Feature Card
───────────────────────────────── */
function FeatureCard({ icon: Icon, title, desc, iconBg, iconColor }: any) {
  return (
    <div className="tf-card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{
        width: 38, height: 38, borderRadius: 10, background: iconBg,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Icon style={{ width: 17, height: 17, color: iconColor }} />
      </div>
      <div>
        <h3 style={{ fontFamily: "Inter, sans-serif", fontSize: 15, fontWeight: 700, color: "#111827", marginBottom: 6 }}>
          {title}
        </h3>
        <p style={{ fontFamily: "Inter, sans-serif", fontSize: 14, color: "#6b7280", lineHeight: 1.6 }}>
          {desc}
        </p>
      </div>
    </div>
  );
}

/* ─────────────────────────────────
   MAIN AUTH PAGE
───────────────────────────────── */
export default function AuthPage() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", firstName: "", lastName: "" });

  if (!isLoading && user) return <Redirect to="/" />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body = mode === "login" ? { email: form.email, password: form.password } : form;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ variant: "destructive", title: mode === "login" ? "Login failed" : "Sign up failed", description: data.message || "Something went wrong" });
        return;
      }
      window.location.href = "/";
    } catch {
      toast({ variant: "destructive", title: "Error", description: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f0f4f8", fontFamily: "Inter, sans-serif" }}>

      {/* ══════════════════════════════════
          NAVBAR — White, frosted, minimal
      ══════════════════════════════════ */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
        height: 64,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 40px",
        background: "rgba(255,255,255,0.92)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(17,24,39,0.06)",
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 7, background: "#111827", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Zap style={{ width: 14, height: 14, color: "#fff" }} />
          </div>
          <span style={{ fontFamily: "Inter, sans-serif", fontWeight: 800, fontSize: 16, color: "#111827", letterSpacing: "-0.02em" }}>
            TaskFlow
          </span>
        </div>

        {/* Nav links */}
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          {["Features", "Pricing", "About"].map(l => (
            <a key={l} href="#"
              style={{ fontFamily: "Inter, sans-serif", fontSize: 14, fontWeight: 500, color: "#6b7280", textDecoration: "none", transition: "color 0.15s" }}
              onMouseEnter={e => (e.currentTarget.style.color = "#111827")}
              onMouseLeave={e => (e.currentTarget.style.color = "#6b7280")}
            >{l}</a>
          ))}
        </div>

        {/* CTA buttons */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            onClick={() => { setMode("login"); document.getElementById("auth-section")?.scrollIntoView({ behavior: "smooth" }); }}
            style={{ fontFamily: "Inter, sans-serif", fontSize: 14, fontWeight: 500, color: "#6b7280", background: "none", border: "none", cursor: "pointer" }}
          >
            Log in
          </button>
          <button
            id="btn-nav-signup"
            onClick={() => { setMode("register"); document.getElementById("auth-section")?.scrollIntoView({ behavior: "smooth" }); }}
            className="tf-btn-primary"
            style={{ padding: "8px 18px", fontSize: 13 }}
          >
            Get Started →
          </button>
        </div>
      </nav>

      {/* ══════════════════════════════════
          HERO — Sky/Cloud Background Card
          (exactly matching screenshot)
      ══════════════════════════════════ */}
      <section style={{ paddingTop: 80 }}>
        {/* Outer container with slight gray bg — matches screenshot wrapper */}
        <div style={{ padding: "16px 24px 0", maxWidth: 1200, margin: "0 auto" }}>
          {/* Sky card — rounded, with cloud background image */}
          <div style={{
            position: "relative",
            borderRadius: 20,
            overflow: "hidden",
            backgroundImage: "url('/hero-sky.png')",
            backgroundSize: "cover",
            backgroundPosition: "center top",
            minHeight: 520,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "72px 24px 80px",
          }}>
            {/* Subtle blue overlay to deepen the sky slightly */}
            <div style={{
              position: "absolute", inset: 0,
              background: "linear-gradient(180deg, rgba(59,130,246,0.18) 0%, rgba(99,162,236,0.10) 60%, rgba(255,255,255,0.05) 100%)",
            }} />

            {/* Subtle shooting star lines overlay — CSS only */}
            <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", opacity: 0.7 }} viewBox="0 0 1200 520" preserveAspectRatio="none">
              <line x1="80" y1="60" x2="200" y2="130" stroke="white" strokeWidth="1" opacity="0.5" strokeLinecap="round"/>
              <line x1="120" y1="90" x2="200" y2="130" stroke="white" strokeWidth="0.6" opacity="0.3" strokeLinecap="round"/>
              <line x1="940" y1="80" x2="1060" y2="150" stroke="white" strokeWidth="1" opacity="0.5" strokeLinecap="round"/>
              <line x1="980" y1="105" x2="1060" y2="150" stroke="white" strokeWidth="0.6" opacity="0.3" strokeLinecap="round"/>
            </svg>

            {/* Content — all centered, white text */}
            <div style={{ position: "relative", zIndex: 1, textAlign: "center", maxWidth: 720 }}>

              {/* Announcement badge — matches screenshot exactly */}
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 10,
                background: "rgba(255,255,255,0.22)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                border: "1px solid rgba(255,255,255,0.40)",
                borderRadius: 1000,
                padding: "7px 18px",
                marginBottom: 32,
              }}>
                <span style={{ fontSize: 14 }}>✦</span>
                <span style={{ fontFamily: "Inter, sans-serif", fontSize: 13, fontWeight: 500, color: "rgba(255,255,255,0.95)" }}>
                  We are launched Taskflow Beta 1.2
                </span>
                <span style={{ color: "rgba(255,255,255,0.45)", fontSize: 13 }}>|</span>
                <span style={{
                  fontFamily: "Inter, sans-serif", fontSize: 13, fontWeight: 600, color: "#ffffff",
                  display: "flex", alignItems: "center", gap: 4,
                }}>
                  See Updates <ArrowUpRight style={{ width: 13, height: 13 }} />
                </span>
              </div>

              {/* Main headline — exactly matches screenshot typography */}
              <h1 style={{
                fontFamily: "Inter, sans-serif",
                fontWeight: 800,
                fontSize: "clamp(40px, 6vw, 68px)",
                lineHeight: 1.08,
                letterSpacing: "-0.04em",
                color: "#ffffff",
                textShadow: "0 2px 20px rgba(0,0,0,0.15)",
                marginBottom: 20,
              }}>
                Smart Task Management<br />for High-Performing Teams
              </h1>

              {/* Subtitle */}
              <p style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "clamp(14px, 1.6vw, 17px)",
                fontWeight: 400,
                lineHeight: 1.6,
                color: "rgba(255,255,255,0.88)",
                maxWidth: 580,
                margin: "0 auto 36px",
                textShadow: "0 1px 8px rgba(0,0,0,0.10)",
              }}>
                TaskFlow helps teams move work forward by combining smart routing, automated emails, and personalized dashboards in one platform.
              </p>

              {/* CTA Buttons — exact match to screenshot */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
                {/* Black primary button */}
                <button
                  id="btn-get-started"
                  onClick={() => { setMode("register"); document.getElementById("auth-section")?.scrollIntoView({ behavior: "smooth" }); }}
                  style={{
                    fontFamily: "Inter, sans-serif", fontSize: 14, fontWeight: 700,
                    color: "#ffffff", background: "#111827",
                    border: "none", borderRadius: 8,
                    padding: "12px 24px", cursor: "pointer",
                    transition: "opacity 0.15s ease, transform 0.15s ease",
                    letterSpacing: "-0.01em",
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.opacity = "0.88"; (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.opacity = "1"; (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}
                >
                  Get Started - It's Free
                </button>

                {/* White ghost button */}
                <button
                  id="btn-see-demo"
                  onClick={() => document.getElementById("auth-section")?.scrollIntoView({ behavior: "smooth" })}
                  style={{
                    fontFamily: "Inter, sans-serif", fontSize: 14, fontWeight: 600,
                    color: "#111827", background: "#ffffff",
                    border: "1px solid rgba(17,24,39,0.12)", borderRadius: 8,
                    padding: "12px 24px", cursor: "pointer",
                    transition: "background 0.15s ease, transform 0.15s ease",
                    letterSpacing: "-0.01em",
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "#f3f4f6"; (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "#ffffff"; (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}
                >
                  See Demo
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          DASHBOARD PREVIEW SECTION
      ══════════════════════════════════ */}
      <section style={{ padding: "64px 24px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <p style={{ textAlign: "center", fontSize: 13, fontWeight: 600, color: "#9ca3af", fontFamily: "Inter, sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 32 }}>
            Trusted by teams at
          </p>
          <DashboardPreview />
        </div>
      </section>

      {/* ══════════════════════════════════
          FEATURES
      ══════════════════════════════════ */}
      <section style={{ padding: "80px 24px", background: "#f9fafb", borderTop: "1px solid #e5e7eb" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 1000, padding: "4px 14px", marginBottom: 20 }}>
              <Star style={{ width: 11, height: 11, fill: "#3b82f6", color: "#3b82f6" }} />
              <span style={{ fontFamily: "Inter, sans-serif", fontSize: 12, fontWeight: 600, color: "#2563eb" }}>Everything your team needs</span>
            </div>
            <h2 style={{ fontFamily: "Inter, sans-serif", fontSize: "clamp(28px, 3vw, 36px)", fontWeight: 800, color: "#111827", letterSpacing: "-0.03em", marginBottom: 16 }}>
              Built for modern teams
            </h2>
            <p style={{ fontFamily: "Inter, sans-serif", fontSize: 16, color: "#6b7280", maxWidth: 480, margin: "0 auto" }}>
              Ship faster without the complexity. Everything in one place.
            </p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
            <FeatureCard icon={CheckCircle2}  iconBg="#eff6ff" iconColor="#2563eb" title="Smart Task Routing"    desc="Automatically filter and route tasks to specific team members based on their designated teams." />
            <FeatureCard icon={Zap}           iconBg="#faf5ff" iconColor="#7c3aed" title="Email Notifications" desc="Keep everyone in the loop with automated email notifications powered by Nodemailer when tasks are assigned." />
            <FeatureCard icon={Users}         iconBg="#ecfdf5" iconColor="#059669" title="Team Management" desc="Create teams, add members, and manage your organization's structure efficiently." />
            <FeatureCard icon={Star}          iconBg="#fff7ed" iconColor="#d97706" title="Personalized Dashboards"  desc="View your specific tasks alongside team-wide metrics, with overdue badges and completion rates." />
            <FeatureCard icon={Activity}      iconBg="#f0fdf4" iconColor="#16a34a" title="Member Activity"  desc="Drill down into individual member profiles to see their assigned tasks and current progress." />
            <FeatureCard icon={ShieldCheck}   iconBg="#fef2f2" iconColor="#dc2626" title="Secure & Reliable"  desc="Backed by PostgreSQL and secure authentication, your team's data is always protected." />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          AUTH FORM
      ══════════════════════════════════ */}
      <section id="auth-section" style={{ padding: "96px 24px", background: "#ffffff", borderTop: "1px solid #e5e7eb" }}>
        <div style={{ maxWidth: 440, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 36 }}>
            <h2 style={{ fontFamily: "Inter, sans-serif", fontSize: 30, fontWeight: 800, color: "#111827", letterSpacing: "-0.03em", marginBottom: 10 }}>
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h2>
            <p style={{ fontFamily: "Inter, sans-serif", fontSize: 15, color: "#6b7280" }}>
              {mode === "login" ? "Sign in to continue to your workspace" : "Get started free — no credit card required"}
            </p>
          </div>

          <div className="tf-auth-card">
            {/* Google */}
            <button
              id="btn-google-auth"
              type="button"
              onClick={() => { window.location.href = "/api/auth/google"; }}
              style={{
                width: "100%", display: "flex", alignItems: "center", justifyContent: "center",
                gap: 10, padding: "11px 16px", borderRadius: 8, border: "1px solid #e5e7eb",
                background: "#ffffff", fontFamily: "Inter, sans-serif", fontSize: 14, fontWeight: 500,
                color: "#111827", cursor: "pointer", marginBottom: 20, transition: "background 0.15s",
              }}
              onMouseEnter={e => (e.currentTarget.style.background = "#f9fafb")}
              onMouseLeave={e => (e.currentTarget.style.background = "#ffffff")}
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>

            {/* Divider */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <div style={{ flex: 1, height: 1, background: "#e5e7eb" }} />
              <span style={{ fontSize: 12, color: "#9ca3af", fontFamily: "Inter, sans-serif" }}>or</span>
              <div style={{ flex: 1, height: 1, background: "#e5e7eb" }} />
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {mode === "register" && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label className="tf-label" htmlFor="firstName">First name</label>
                    <input id="firstName" className="tf-input" type="text" placeholder="John"
                      value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} />
                  </div>
                  <div>
                    <label className="tf-label" htmlFor="lastName">Last name</label>
                    <input id="lastName" className="tf-input" type="text" placeholder="Doe"
                      value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} />
                  </div>
                </div>
              )}
              <div>
                <label className="tf-label" htmlFor="email">Email address</label>
                <input id="email" className="tf-input" type="email" placeholder="you@company.com" required
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label className="tf-label" htmlFor="password">Password</label>
                <input id="password" className="tf-input" type="password" placeholder="••••••••" required minLength={6}
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
              </div>
              <button
                id="btn-submit-auth"
                type="submit"
                disabled={submitting}
                className="tf-btn-primary"
                style={{ width: "100%", justifyContent: "center", padding: "12px 20px", marginTop: 4, display: "flex", alignItems: "center", gap: 8, opacity: submitting ? 0.6 : 1 }}
              >
                {submitting && <Loader2 style={{ width: 16, height: 16, animation: "spin 1s linear infinite" }} />}
                {mode === "login" ? "Sign in" : "Create account"}
              </button>
            </form>

            <p style={{ textAlign: "center", marginTop: 20, fontSize: 14, color: "#6b7280", fontFamily: "Inter, sans-serif" }}>
              {mode === "login" ? "Don't have an account? " : "Already have an account? "}
              <button
                id="btn-toggle-mode"
                type="button"
                onClick={() => { setMode(mode === "login" ? "register" : "login"); setForm({ email: "", password: "", firstName: "", lastName: "" }); }}
                style={{ color: "#111827", fontWeight: 700, background: "none", border: "none", cursor: "pointer", fontFamily: "Inter, sans-serif", fontSize: 14 }}
              >
                {mode === "login" ? "Sign up free" : "Sign in"}
              </button>
            </p>
            <p style={{ textAlign: "center", marginTop: 12, fontSize: 12, color: "#9ca3af", fontFamily: "Inter, sans-serif" }}>
              By continuing, you agree to our Terms & Privacy Policy.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: "1px solid #e5e7eb", padding: "28px 24px", textAlign: "center", background: "#f9fafb" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 7, marginBottom: 10 }}>
          <div style={{ width: 22, height: 22, borderRadius: 5, background: "#111827", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Zap style={{ width: 11, height: 11, color: "#fff" }} />
          </div>
          <span style={{ fontFamily: "Inter, sans-serif", fontSize: 14, fontWeight: 800, color: "#111827" }}>TaskFlow</span>
        </div>
        <p style={{ fontFamily: "Inter, sans-serif", fontSize: 13, color: "#9ca3af" }}>
          © 2026 TaskFlow Inc. All rights reserved.
        </p>
      </footer>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
