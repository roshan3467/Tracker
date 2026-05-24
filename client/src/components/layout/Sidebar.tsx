import { Link, useLocation } from "wouter";
import { LayoutDashboard, CheckSquare, Settings, LogOut, Users, Menu, Zap } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";

const navItems = [
  { href: "/",         label: "Dashboard", icon: LayoutDashboard },
  { href: "/tasks",    label: "My Tasks",  icon: CheckSquare },
  { href: "/team",     label: "Team",      icon: Users },
  { href: "/settings", label: "Settings",  icon: Settings },
];

function NavContent({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  const { user, logout } = useAuth();

  const displayName = user?.firstName
    ? `${user.firstName}${user.lastName ? " " + user.lastName : ""}`.trim()
    : user?.email?.split("@")[0] || "User";

  const initials = [user?.firstName?.[0], user?.lastName?.[0]]
    .filter(Boolean).join("").toUpperCase() || user?.email?.[0]?.toUpperCase() || "U";

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "#111827" }}>

      {/* ── Logo ── */}
      <div className="tf-sidebar-logo">
        <Link href="/">
          <div style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
            <div style={{
              width: 28, height: 28, borderRadius: 6,
              background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Zap style={{ width: 14, height: 14, color: "#111827" }} />
            </div>
            <span className="tf-sidebar-logo-text">TaskFlow</span>
          </div>
        </Link>
      </div>

      {/* ── Nav ── */}
      <div style={{ flex: 1, overflowY: "auto", padding: "12px 0" }}>
        <p className="tf-sidebar-section-label">Menu</p>
        <nav style={{ padding: "0 8px" }}>
          {navItems.map(item => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  id={`nav-${item.label.toLowerCase().replace(" ", "-")}`}
                  className={`tf-sidebar-item ${active ? "active" : ""}`}
                  onClick={onNavigate}
                >
                  <Icon style={{
                    width: 16, height: 16, flexShrink: 0,
                    color: active ? "#ffffff" : "rgba(255,255,255,0.45)",
                  }} />
                  {item.label}
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* ── User ── */}
      <div className="tf-sidebar-user">
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "10px 8px", borderRadius: 8, marginBottom: 8,
          background: "rgba(255,255,255,0.05)",
        }}>
          <Avatar style={{ width: 32, height: 32, flexShrink: 0 }}>
            <AvatarImage src={user?.profileImageUrl || undefined} />
            <AvatarFallback style={{
              background: "#374151", color: "#ffffff",
              fontSize: 12, fontWeight: 700, fontFamily: "Inter, sans-serif",
            }}>
              {initials}
            </AvatarFallback>
          </Avatar>
          <div style={{ minWidth: 0, flex: 1 }}>
            <p style={{
              fontSize: 13, fontWeight: 600, color: "#ffffff",
              fontFamily: "Inter, sans-serif", overflow: "hidden",
              textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}>
              {displayName}
            </p>
            <p style={{
              fontSize: 11, color: "rgba(255,255,255,0.40)",
              fontFamily: "Inter, sans-serif", overflow: "hidden",
              textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}>
              {user?.email}
            </p>
          </div>
        </div>

        {/* Logout */}
        <button
          id="btn-logout"
          onClick={() => logout()}
          style={{
            width: "100%", display: "flex", alignItems: "center", gap: 10,
            padding: "8px 12px", borderRadius: 8,
            fontFamily: "Inter, sans-serif", fontSize: 14, fontWeight: 500,
            color: "rgba(255,255,255,0.40)", background: "none", border: "none",
            cursor: "pointer", transition: "all 0.15s ease",
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.color = "#fca5a5";
            (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.10)";
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.40)";
            (e.currentTarget as HTMLElement).style.background = "none";
          }}
        >
          <LogOut style={{ width: 15, height: 15 }} />
          Sign out
        </button>
      </div>
    </div>
  );
}

export function Sidebar() {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Desktop */}
      <aside style={{
        width: 256, flexShrink: 0,
        position: "fixed", insetY: 0, left: 0, top: 0, bottom: 0,
        zIndex: 30, background: "#111827",
      }}>
        <NavContent pathname={location} />
      </aside>

      {/* Mobile */}
      <div style={{ position: "fixed", top: 12, left: 12, zIndex: 40 }} className="md:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button
              id="btn-mobile-menu"
              style={{
                width: 36, height: 36, borderRadius: 8, border: "1px solid rgba(255,255,255,0.12)",
                background: "#111827", color: "#ffffff", display: "flex",
                alignItems: "center", justifyContent: "center", cursor: "pointer",
              }}
            >
              <Menu style={{ width: 16, height: 16 }} />
            </button>
          </SheetTrigger>
          <SheetContent side="left" style={{ padding: 0, width: 256, border: "none" }}>
            <NavContent pathname={location} onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
