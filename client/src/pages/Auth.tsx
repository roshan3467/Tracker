import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CheckCircle2, Zap, ArrowUpRight, Star, Users, Activity, ShieldCheck } from "lucide-react";

/* ─────────────────────────────────
   Mini Dashboard Preview (below hero)
───────────────────────────────── */
function DashboardPreview() {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const tasks = [
    { name: "Design new landing page",   initials: "RS", color: "#3b82f6", status: "done",     due: "May 28" },
    { name: "Fix authentication bug",    initials: "AM", color: "#8b5cf6", status: "progress", due: "May 26" },
    { name: "Write Q2 report",           initials: "JP", color: "#10b981", status: "pending",  due: "Jun 2"  },
    { name: "Update API documentation",  initials: "SS", color: "#f59e0b", status: "progress", due: "Jun 5"  },
    { name: "User research interviews",  initials: "LM", color: "#ef4444", status: "done",     due: "May 25" },
  ];

  return (
    <div style={{
      background: "rgba(255, 255, 255, 0.85)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      borderRadius: 20,
      border: "1px solid rgba(255, 255, 255, 0.5)",
      overflow: "hidden",
      boxShadow: "0 10px 40px rgba(17, 24, 39, 0.08)",
      width: "100%",
      maxWidth: 760,
      margin: "0 auto",
      transition: "transform 0.3s ease, box-shadow 0.3s ease",
    }}>
      {/* Top bar */}
      <div style={{
        background: "rgba(249, 250, 251, 0.6)",
        borderBottom: "1px solid rgba(229, 231, 235, 0.5)",
        padding: "14px 20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 9, height: 9, borderRadius: "50%", background: "#ef4444" }} />
          <div style={{ width: 9, height: 9, borderRadius: "50%", background: "#f59e0b" }} />
          <div style={{ width: 9, height: 9, borderRadius: "50%", background: "#22c55e" }} />
          <span style={{ marginLeft: 10, fontSize: 12, fontWeight: 600, color: "#111827", fontFamily: "Inter, sans-serif" }}>
            My Tasks — TaskPulse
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
        gridTemplateColumns: "1fr 80px 100px 70px",
        padding: "10px 20px",
        background: "rgba(249, 250, 251, 0.4)",
        borderBottom: "1px solid rgba(229, 231, 235, 0.4)",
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
        <div 
          key={i} 
          onMouseEnter={() => setHoveredRow(i)}
          onMouseLeave={() => setHoveredRow(null)}
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 80px 100px 70px",
            padding: "12px 20px",
            alignItems: "center",
            borderBottom: i < tasks.length - 1 ? "1px solid rgba(243, 244, 246, 0.6)" : "none",
            background: hoveredRow === i ? "rgba(243, 244, 246, 0.5)" : "transparent",
            transition: "all 0.2s ease",
            transform: hoveredRow === i ? "translateX(4px)" : "translateX(0)",
          }}
        >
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

function FeatureCard({ icon: Icon, title, desc, iconBg, iconColor }: any) {
  const [hovered, setHovered] = useState(false);
  return (
    <div 
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "rgba(255, 255, 255, 0.72)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: hovered ? "1px solid rgba(22, 101, 52, 0.4)" : "1px solid rgba(255, 255, 255, 0.5)",
        borderRadius: 18,
        padding: "32px 28px",
        transform: hovered ? "translateY(-6px)" : "translateY(0)",
        boxShadow: hovered 
          ? "0 20px 40px rgba(17, 24, 39, 0.12), 0 0 0 1px rgba(255, 255, 255, 0.6)" 
          : "0 8px 24px rgba(17, 24, 39, 0.04)",
        transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <div style={{
        width: 40, height: 40, borderRadius: 10, background: iconBg,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Icon style={{ width: 18, height: 18, color: iconColor }} />
      </div>
      <div>
        <h3 style={{ fontFamily: "Outfit, sans-serif", fontSize: 16, fontWeight: 700, color: "#111827", marginBottom: 6 }}>
          {title}
        </h3>
        <p style={{ fontFamily: "Inter, sans-serif", fontSize: 14, color: "#6b7280", lineHeight: 1.6 }}>
          {desc}
        </p>
      </div>
    </div>
  );
}

export default function AuthPage() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", firstName: "", lastName: "" });
  const [heroHovered, setHeroHovered] = useState(false);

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
    <div style={{ minHeight: "100vh", background: "#f3f4f6", fontFamily: "Inter, sans-serif", overflowX: "hidden" }}>

      {/* ══════════════════════════════════
          NAVBAR — Frosted Glass minimal
      ══════════════════════════════════ */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
        height: 64,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 40px",
        background: "rgba(255, 255, 255, 0.8)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(17, 24, 39, 0.05)",
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 7, background: "#0f172a", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Zap style={{ width: 14, height: 14, color: "#fff" }} />
          </div>
          <span style={{ fontFamily: "Outfit, sans-serif", fontWeight: 800, fontSize: 18, color: "#0f172a", letterSpacing: "-0.02em" }}>
            TaskPulse
          </span>
        </div>

        {/* Nav links */}
        <div className="hidden md:flex" style={{ display: "flex", alignItems: "center", gap: 32 }}>
          {["Features", "Pricing", "About"].map(l => (
            <a key={l} href="#"
              style={{ fontFamily: "Inter, sans-serif", fontSize: 14, fontWeight: 500, color: "#6b7280", textDecoration: "none", transition: "color 0.15s" }}
              onMouseEnter={e => (e.currentTarget.style.color = "#2563eb")}
              onMouseLeave={e => (e.currentTarget.style.color = "#6b7280")}
            >{l}</a>
          ))}
        </div>

        {/* CTA buttons */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button
            onClick={() => { setMode("login"); document.getElementById("auth-section")?.scrollIntoView({ behavior: "smooth" }); }}
            style={{ fontFamily: "Inter, sans-serif", fontSize: 14, fontWeight: 500, color: "#6b7280", background: "none", border: "none", cursor: "pointer", transition: "color 0.15s" }}
            onMouseEnter={e => (e.currentTarget.style.color = "#2563eb")}
            onMouseLeave={e => (e.currentTarget.style.color = "#6b7280")}
          >
            Log in
          </button>
          <button
            id="btn-nav-signup"
            onClick={() => { setMode("register"); document.getElementById("auth-section")?.scrollIntoView({ behavior: "smooth" }); }}
            style={{
              fontFamily: "Outfit, sans-serif",
              fontSize: 13,
              fontWeight: 700,
              color: "#ffffff",
              background: "#0f172a",
              border: "none",
              borderRadius: 30,
              padding: "10px 20px",
              cursor: "pointer",
              transition: "all 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.background = "#2563eb";
              (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.background = "#0f172a";
              (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
            }}
          >
            Get Started →
          </button>
        </div>
      </nav>

      {/* ══════════════════════════════════
          HERO — Landscape Cover Section
      ══════════════════════════════════ */}
      <section style={{ paddingTop: 80 }}>
        <div style={{ padding: "20px 24px 0", maxWidth: 1200, margin: "0 auto" }}>
          <div 
            className="tf-hero-container"
            onMouseEnter={() => setHeroHovered(true)}
            onMouseLeave={() => setHeroHovered(false)}
            style={{
              position: "relative",
              borderRadius: 24,
              overflow: "hidden",
              minHeight: 560,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "60px 48px",
              textAlign: "center",
            }}
          >
            {/* Background Image with Zoom on hover */}
            <div style={{
              position: "absolute",
              inset: 0,
              backgroundImage: "url('/cover.jpg')",
              backgroundSize: "cover",
              backgroundPosition: "center center",
              transform: heroHovered ? "scale(1.04)" : "scale(1)",
              transition: "transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
            }} />

            {/* Soft dark overlay to ensure readability of white text against cover.jpg landscape */}
            <div style={{
              position: "absolute", inset: 0,
              background: heroHovered 
                ? "linear-gradient(180deg, rgba(15, 23, 42, 0.5) 0%, rgba(15, 23, 42, 0.3) 100%)"
                : "linear-gradient(180deg, rgba(15, 23, 42, 0.4) 0%, rgba(15, 23, 42, 0.2) 100%)",
              transition: "background 0.5s ease",
            }} />

            {/* Direct typographic hero contents - NO card container wrapper */}
            <div 
              style={{
                position: "relative",
                zIndex: 1,
                textAlign: "center",
                maxWidth: 820,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                transform: heroHovered ? "translateY(-4px)" : "translateY(0)",
                transition: "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            >
              {/* Announcement badge */}
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                background: "rgba(255, 255, 255, 0.18)",
                border: "1px solid rgba(255, 255, 255, 0.28)",
                borderRadius: 1000,
                padding: "6px 16px",
                marginBottom: 24,
                backdropFilter: "blur(4px)",
                WebkitBackdropFilter: "blur(4px)",
              }}>
                <span style={{ fontSize: 12, color: "#ffffff" }}>✦</span>
                <span style={{ fontFamily: "Outfit, sans-serif", fontSize: 12, fontWeight: 500, color: "#ffffff" }}>
                  We are launched Taskflow Beta 1.2
                </span>
                <span style={{ color: "rgba(255, 255, 255, 0.3)", fontSize: 12 }}>|</span>
                <span style={{
                  fontFamily: "Outfit, sans-serif", fontSize: 12, fontWeight: 600, color: "#ffffff",
                  display: "inline-flex", alignItems: "center", gap: 3
                }}>
                  See Updates ↗
                </span>
              </div>

              {/* Headline */}
              <h1 style={{
                fontFamily: "Outfit, sans-serif",
                fontWeight: 700,
                fontSize: "clamp(38px, 6vw, 64px)",
                lineHeight: 1.05,
                letterSpacing: "-0.03em",
                color: "#ffffff",
                marginBottom: 24,
                maxWidth: 800,
                textShadow: heroHovered ? "0 8px 30px rgba(0,0,0,0.35)" : "0 4px 15px rgba(0,0,0,0.15)",
                transition: "all 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
              }}>
                Smart Task Management for High-Performing Teams
              </h1>

              {/* Subtitle */}
              <p style={{
                fontFamily: "Inter, sans-serif",
                fontSize: 16,
                fontWeight: 500,
                lineHeight: 1.65,
                color: "rgba(255, 255, 255, 0.95)",
                marginBottom: 40,
                maxWidth: 680,
              }}>
                TaskFlow helps teams move work forward by combining smart routing, automated emails, and personalized dashboards in one platform.
              </p>

              {/* Action Buttons */}
              <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", justifyContent: "center" }}>
                <button
                  id="btn-get-started"
                  onClick={() => { setMode("register"); document.getElementById("auth-section")?.scrollIntoView({ behavior: "smooth" }); }}
                  style={{
                    fontFamily: "Outfit, sans-serif", fontSize: 14, fontWeight: 700,
                    color: "#ffffff", background: "#0f172a",
                    border: "none", borderRadius: 30,
                    padding: "14px 28px", cursor: "pointer",
                    transition: "all 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
                    letterSpacing: "-0.01em",
                    boxShadow: "0 10px 25px rgba(15, 23, 42, 0.15)",
                  }}
                  onMouseEnter={e => { 
                    (e.currentTarget as HTMLElement).style.background = "#1e293b"; 
                    (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={e => { 
                    (e.currentTarget as HTMLElement).style.background = "#0f172a"; 
                    (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                  }}
                >
                  Get Started - It's Free
                </button>

                <button
                  id="btn-see-demo"
                  onClick={() => document.getElementById("auth-section")?.scrollIntoView({ behavior: "smooth" })}
                  style={{
                    fontFamily: "Outfit, sans-serif", fontSize: 14, fontWeight: 700,
                    color: "#0f172a", background: "#ffffff",
                    border: "none", borderRadius: 30,
                    padding: "14px 28px", cursor: "pointer",
                    transition: "all 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
                    boxShadow: "0 10px 25px rgba(255, 255, 255, 0.1)",
                  }}
                  onMouseEnter={e => { 
                    (e.currentTarget as HTMLElement).style.background = "#f8fafc"; 
                    (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)"; 
                  }}
                  onMouseLeave={e => { 
                    (e.currentTarget as HTMLElement).style.background = "#ffffff"; 
                    (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; 
                  }}
                >
                  See Demo
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          FEATURES — Blurred Mid-Background Card Grid
      ══════════════════════════════════ */}
      <section style={{
        position: "relative",
        padding: "96px 24px",
        backgroundImage: "url('/mid.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center center",
        borderTop: "1px solid rgba(17,24,39,0.05)",
      }}>
        {/* Semi-transparent frosted white overlay to ensure high text contrast and visual clarity */}
        <div style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(243,244,246,0.85) 0%, rgba(243,244,246,0.7) 100%)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          zIndex: 0,
        }} />

        <div style={{ position: "relative", zIndex: 1, maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(37, 99, 235, 0.08)", border: "1px solid rgba(37, 99, 235, 0.15)", borderRadius: 1000, padding: "4px 14px", marginBottom: 16 }}>
              <Star style={{ width: 12, height: 12, fill: "#2563eb", color: "#2563eb" }} />
              <span style={{ fontFamily: "Outfit, sans-serif", fontSize: 12, fontWeight: 700, color: "#2563eb" }}>Complete Toolset</span>
            </div>
            <h2 style={{ fontFamily: "Outfit, sans-serif", fontSize: "clamp(28px, 3vw, 36px)", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.03em", marginBottom: 16 }}>
              Built for Modern Collaborative Teams
            </h2>
            <p style={{ fontFamily: "Inter, sans-serif", fontSize: 16, color: "#475569", maxWidth: 520, margin: "0 auto", fontWeight: 500 }}>
              Say goodbye to chaotic threads. Centralized visibility, custom categories, and team synchronization.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
            <FeatureCard icon={CheckCircle2}  iconBg="#eff6ff" iconColor="#2563eb" title="Collaborative Routing" desc="Delegate tasks to team members across departments instantly with absolute clarity." />
            <FeatureCard icon={Zap}           iconBg="#f0f9ff" iconColor="#0284c7" title="Instant Updates" desc="Automated email alerts keep assignees informed the moment priority changes or deadlines approach." />
            <FeatureCard icon={Users}         iconBg="#eff6ff" iconColor="#2563eb" title="Centralized Workspaces" desc="Organize projects by departments, assign roles, and align team members in seconds." />
            <FeatureCard icon={Star}          iconBg="#f0f9ff" iconColor="#0284c7" title="Personalized Feeds"  desc="See your immediate priorities in a clean, distraction-free queue." />
            <FeatureCard icon={Activity}      iconBg="#eff6ff" iconColor="#2563eb" title="Actionable Metrics"  desc="Monitor progress, view active backlogs, and track completion rates at a glance." />
            <FeatureCard icon={ShieldCheck}   iconBg="#f0f9ff" iconColor="#0284c7" title="Real-time Syncing"  desc="Built with robust database synchronization so updates reflect instantly across all screens." />
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          AUTH FORM — Sky Styled Frosted Card
      ══════════════════════════════════ */}
      <section id="auth-section" style={{
        position: "relative",
        padding: "110px 24px",
        backgroundImage: "url('/hero-sky.png')",
        backgroundSize: "cover",
        backgroundPosition: "center center",
        borderTop: "1px solid rgba(17,24,39,0.05)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden"
      }}>
        {/* Soft white backdrop overlay to keep text legible */}
        <div style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(255,255,255,0.65) 0%, rgba(255,255,255,0.45) 100%)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          zIndex: 0,
        }} />

        <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 440, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 36 }}>
            <h2 style={{ fontFamily: "Outfit, sans-serif", fontSize: 32, fontWeight: 800, color: "#0f172a", letterSpacing: "-0.03em", marginBottom: 10 }}>
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h2>
            <p style={{ fontFamily: "Inter, sans-serif", fontSize: 15, color: "#475569", fontWeight: 500 }}>
              {mode === "login" ? "Sign in to access your team dashboard" : "Get started with your collaborative tracker"}
            </p>
          </div>

          <div className="tf-auth-card" style={{
            background: "rgba(255, 255, 255, 0.78)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 255, 255, 0.6)",
            borderRadius: 24,
            padding: "40px",
            boxShadow: "0 30px 60px rgba(15, 23, 42, 0.08), 0 0 0 1px rgba(255, 255, 255, 0.5)",
          }}>
            {/* Google */}
            <button
              id="btn-google-auth"
              type="button"
              onClick={() => { window.location.href = "/api/auth/google"; }}
              style={{
                width: "100%", display: "flex", alignItems: "center", justifyContent: "center",
                gap: 10, padding: "12px 16px", borderRadius: 8, border: "1px solid rgba(15, 23, 42, 0.15)",
                background: "rgba(255, 255, 255, 0.8)", fontFamily: "Outfit, sans-serif", fontSize: 14, fontWeight: 600,
                color: "#0f172a", cursor: "pointer", marginBottom: 20, transition: "all 0.15s ease",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = "#ffffff";
                e.currentTarget.style.borderColor = "rgba(37, 99, 235, 0.3)";
                e.currentTarget.style.transform = "translateY(-1px)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.8)";
                e.currentTarget.style.borderColor = "rgba(15, 23, 42, 0.15)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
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
              <div style={{ flex: 1, height: 1, background: "rgba(15, 23, 42, 0.1)" }} />
              <span style={{ fontSize: 12, color: "#6b7280", fontFamily: "Outfit, sans-serif", fontWeight: 600 }}>or</span>
              <div style={{ flex: 1, height: 1, background: "rgba(15, 23, 42, 0.1)" }} />
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {mode === "register" && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label className="tf-label" style={{ color: "#475569", fontWeight: 600 }} htmlFor="firstName">First name</label>
                    <input id="firstName" className="tf-input" type="text" placeholder="John"
                      style={{ borderRadius: 8, border: "1px solid rgba(15, 23, 42, 0.15)" }}
                      value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} />
                  </div>
                  <div>
                    <label className="tf-label" style={{ color: "#475569", fontWeight: 600 }} htmlFor="lastName">Last name</label>
                    <input id="lastName" className="tf-input" type="text" placeholder="Doe"
                      style={{ borderRadius: 8, border: "1px solid rgba(15, 23, 42, 0.15)" }}
                      value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} />
                  </div>
                </div>
              )}
              <div>
                <label className="tf-label" style={{ color: "#475569", fontWeight: 600 }} htmlFor="email">Email address</label>
                <input id="email" className="tf-input" type="email" placeholder="you@company.com" required
                  style={{ borderRadius: 8, border: "1px solid rgba(15, 23, 42, 0.15)" }}
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label className="tf-label" style={{ color: "#475569", fontWeight: 600 }} htmlFor="password">Password</label>
                <input id="password" className="tf-input" type="password" placeholder="••••••••" required minLength={6}
                  style={{ borderRadius: 8, border: "1px solid rgba(15, 23, 42, 0.15)" }}
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
              </div>
              <button
                id="btn-submit-auth"
                type="submit"
                disabled={submitting}
                style={{
                  width: "100%", justifyContent: "center", padding: "12px 20px", marginTop: 4, display: "flex", alignItems: "center", gap: 8, opacity: submitting ? 0.6 : 1,
                  background: "#0f172a", color: "#ffffff", border: "none", borderRadius: 8, fontFamily: "Outfit, sans-serif", fontSize: 14, fontWeight: 700, cursor: "pointer",
                  transition: "all 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
                  boxShadow: "0 4px 12px rgba(15, 23, 42, 0.15)",
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = "#2563eb";
                  e.currentTarget.style.transform = "translateY(-1px)";
                  e.currentTarget.style.boxShadow = "0 6px 16px rgba(37, 99, 235, 0.25)";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = "#0f172a";
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 4px 12px rgba(15, 23, 42, 0.15)";
                }}
              >
                {submitting && <Loader2 style={{ width: 16, height: 16, animation: "spin 1s linear infinite" }} />}
                {mode === "login" ? "Sign in" : "Create account"}
              </button>
            </form>

            <p style={{ textAlign: "center", marginTop: 20, fontSize: 14, color: "#475569", fontFamily: "Inter, sans-serif" }}>
              {mode === "login" ? "Don't have an account? " : "Already have an account? "}
              <button
                id="btn-toggle-mode"
                type="button"
                onClick={() => { setMode(mode === "login" ? "register" : "login"); setForm({ email: "", password: "", firstName: "", lastName: "" }); }}
                style={{ color: "#2563eb", fontWeight: 700, background: "none", border: "none", cursor: "pointer", fontFamily: "Outfit, sans-serif", fontSize: 14 }}
              >
                {mode === "login" ? "Sign up free" : "Sign in"}
              </button>
            </p>
            <p style={{ textAlign: "center", marginTop: 12, fontSize: 12, color: "#6b7280", fontFamily: "Inter, sans-serif" }}>
              By continuing, you agree to our Terms & Privacy Policy.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        position: "relative",
        backgroundImage: "url('/footer.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center center",
        padding: "80px 24px 64px",
        textAlign: "center",
        borderTop: "1px solid rgba(17,24,39,0.05)",
      }}>
        {/* High contrast overlay */}
        <div style={{
          position: "absolute",
          inset: 0,
          background: "rgba(15, 23, 42, 0.8)",
          backdropFilter: "blur(3px)",
          WebkitBackdropFilter: "blur(3px)",
          zIndex: 0,
        }} />

        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <div style={{ width: 24, height: 24, borderRadius: 6, background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Zap style={{ width: 12, height: 12, color: "#2563eb" }} />
            </div>
            <span style={{ fontFamily: "Outfit, sans-serif", fontSize: 18, fontWeight: 800, color: "#ffffff", letterSpacing: "-0.01em" }}>TaskPulse</span>
          </div>
          <p style={{ fontFamily: "Inter, sans-serif", fontSize: 14, color: "rgba(255, 255, 255, 0.7)", maxWidth: 360, margin: "0 auto 24px", lineHeight: 1.5 }}>
            Deliver faster outcomes, coordinate teams, and scale your operations seamlessly.
          </p>
          <p style={{ fontFamily: "Inter, sans-serif", fontSize: 12, color: "rgba(255, 255, 255, 0.45)" }}>
            © 2026 TaskPulse Inc. All rights reserved.
          </p>
        </div>
      </footer>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        
        @media (max-width: 768px) {
          .tf-hero-container {
            padding: 40px 16px !important;
            justify-content: center !important;
            min-height: 480px !important;
          }
        }
      `}</style>
    </div>
  );
}
