import { Sidebar } from "@/components/layout/Sidebar";
import { useAuth } from "@/hooks/use-auth";
import { useTasks } from "@/hooks/use-tasks";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, Clock, AlertCircle, TrendingUp, Plus, ArrowRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "wouter";

/* ─── Animated count-up ─── */
function useCountUp(target: number, duration = 800) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (target === 0) { setValue(0); return; }
    let current = 0;
    const step = Math.max(1, Math.ceil(target / (duration / 16)));
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      setValue(current);
      if (current >= target) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [target]);
  return value;
}

/* ─── Greeting ─── */
function getGreeting(name: string) {
  const h = new Date().getHours();
  const g = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  return `${g}, ${name}`;
}

/* ─── Stat Card ─── */
function StatCard({ label, value, icon: Icon, iconBg, iconColor, trend }: {
  label: string; value: number; icon: any; iconBg: string; iconColor: string; trend?: string;
}) {
  const displayed = useCountUp(value);
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="tf-stat-card hover-lift"
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
        <div style={{ width: 36, height: 36, borderRadius: 8, background: iconBg, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon style={{ width: 16, height: 16, color: iconColor }} />
        </div>
        {trend && (
          <span style={{ fontSize: 11, fontWeight: 600, color: "#15803d", background: "#dcfce7", padding: "2px 8px", borderRadius: 1000 }}>
            {trend}
          </span>
        )}
      </div>
      <div className="tf-stat-label">{label}</div>
      <div className="tf-stat-value">{displayed}</div>
    </motion.div>
  );
}

/* ─── Custom Recharts Tooltip ─── */
function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#fff", border: "1px solid #e5e7eb", borderRadius: 8,
      padding: "10px 14px", fontFamily: "Inter, sans-serif",
      boxShadow: "0 4px 16px rgba(17,24,39,0.10)",
    }}>
      <p style={{ fontSize: 13, fontWeight: 600, color: "#111827", marginBottom: 2 }}>{label}</p>
      <p style={{ fontSize: 13, color: "#6b7280" }}>{payload[0].value} task{payload[0].value !== 1 ? "s" : ""}</p>
    </div>
  );
}

/* ─── Status badge ─── */
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    completed: "tf-status-done",
    in_progress: "tf-status-progress",
    pending: "tf-status-pending",
  };
  const label: Record<string, string> = {
    completed: "Done", in_progress: "In Progress", pending: "Pending"
  };
  return <span className={map[status] || map.pending}>{label[status] || status}</span>;
}

/* ─── Main Dashboard ─── */
export default function Dashboard() {
  const { user } = useAuth();
  const { data: tasks, isLoading } = useTasks();
  const [activeTab, setActiveTab] = useState<'my' | 'all'>('my');

  if (isLoading) return <DashboardSkeleton />;

  const displayedTasks = tasks?.filter(t => activeTab === 'all' || t.assignedToId === user?.id) || [];

  const completed  = displayedTasks.filter(t => t.status === "completed").length  || 0;
  const inProgress = displayedTasks.filter(t => t.status === "in_progress").length || 0;
  const pending    = displayedTasks.filter(t => t.status === "pending").length     || 0;
  const total      = displayedTasks.length || 0;
  const completion = total > 0 ? Math.round((completed / total) * 100) : 0;

  const chartData = [
    { name: "Pending",     value: pending,    color: "#e5e7eb" },
    { name: "In Progress", value: inProgress, color: "#111827" },
    { name: "Completed",   value: completed,  color: "#6b7280" },
  ];

  const displayName =
    user?.firstName ? user.firstName :
    user?.email?.split("@")[0] || "there";

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f9fafb", fontFamily: "Inter, sans-serif" }}>
      <Sidebar />

      <main className="flex-1 md:ml-64 pt-16 md:pt-0 overflow-y-auto min-h-screen">

        {/* ── Top bar ── */}
        <div 
          className="sticky top-16 md:top-0 z-20 flex items-center justify-between border-b border-[#e5e7eb] px-4 md:px-8 bg-opacity-90 backdrop-blur-md"
          style={{
            background: "rgba(249,250,251,0.90)",
            height: 64,
          }}
        >
          <p style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>Dashboard</p>
          <Link href="/tasks">
            <button
              id="btn-new-task"
              className="tf-btn-primary"
              style={{ padding: "8px 16px", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}
            >
              <Plus style={{ width: 14, height: 14 }} />
              New Task
            </button>
          </Link>
        </div>

        <div className="py-8 px-4 md:px-8 max-w-[1200px]" style={{ margin: "0 auto", width: "100%" }}>

          {/* ── Header ── */}
          <motion.div
            style={{ marginBottom: 36 }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 style={{ fontSize: 26, fontWeight: 800, color: "#111827", letterSpacing: "-0.03em", marginBottom: 4 }}>
              {getGreeting(displayName)} 👋
            </h1>
            <p style={{ fontSize: 14, color: "#6b7280", marginBottom: 20 }}>
              Here's what's happening with your projects today.
            </p>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => setActiveTab('my')}
                style={{
                  padding: '8px 16px',
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 600,
                  background: activeTab === 'my' ? '#111827' : '#fff',
                  color: activeTab === 'my' ? '#fff' : '#6b7280',
                  border: activeTab === 'my' ? '1px solid #111827' : '1px solid #e5e7eb',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                My Tasks
              </button>
              <button
                onClick={() => setActiveTab('all')}
                style={{
                  padding: '8px 16px',
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 600,
                  background: activeTab === 'all' ? '#111827' : '#fff',
                  color: activeTab === 'all' ? '#fff' : '#6b7280',
                  border: activeTab === 'all' ? '1px solid #111827' : '1px solid #e5e7eb',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                All Tasks
              </button>
            </div>
          </motion.div>

          {/* ── Progress bar ── */}
          {total > 0 && (
            <motion.div
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 sm:gap-5"
              style={{
                background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12,
                padding: "20px 24px", marginBottom: 28,
              }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>Overall completion</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#111827" }}>{completion}%</span>
                </div>
                <div className="tf-progress-bar">
                  <motion.div
                    className="tf-progress-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${completion}%` }}
                    transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
                  />
                </div>
              </div>
              <div style={{ fontSize: 13, color: "#6b7280", flexShrink: 0 }}>
                {completed} / {total} tasks
              </div>
            </motion.div>
          )}

          {/* ── Stat Grid ── */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 28 }}>
            <StatCard label="Total Tasks"  value={total}      icon={TrendingUp}  iconBg="#f3f4f6"  iconColor="#111827" />
            <StatCard label="Completed"    value={completed}  icon={CheckCircle2} iconBg="#dcfce7"  iconColor="#15803d" trend={`${completion}%`} />
            <StatCard label="In Progress"  value={inProgress} icon={Clock}        iconBg="#fef9c3"  iconColor="#a16207" />
            <StatCard label="Pending"      value={pending}    icon={AlertCircle}  iconBg="#f3f4f6"  iconColor="#6b7280" />
          </div>

          {/* ── Chart + Activity ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

            {/* Bar Chart */}
            <motion.div
              style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 24 }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: 15, fontWeight: 700, color: "#111827", letterSpacing: "-0.01em", marginBottom: 4 }}>
                  Task Overview
                </h2>
                <p style={{ fontSize: 13, color: "#9ca3af" }}>Status distribution</p>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData} barSize={40}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false}
                    tick={{ fontSize: 12, fill: "#9ca3af", fontFamily: "Inter, sans-serif" }} />
                  <YAxis axisLine={false} tickLine={false} allowDecimals={false}
                    tick={{ fontSize: 12, fill: "#9ca3af", fontFamily: "Inter, sans-serif" }} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(17,24,39,0.03)", radius: 6 }} />
                  <Bar dataKey="value" radius={[6, 6, 3, 3]}>
                    {chartData.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Recent Activity */}
            <motion.div
              style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 24 }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22 }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
                <div>
                  <h2 style={{ fontSize: 15, fontWeight: 700, color: "#111827", letterSpacing: "-0.01em", marginBottom: 4 }}>
                    Recent Tasks
                  </h2>
                  <p style={{ fontSize: 13, color: "#9ca3af" }}>Latest updates</p>
                </div>
                <Link href="/tasks">
                  <button
                    id="btn-view-all"
                    style={{ fontSize: 13, fontWeight: 600, color: "#111827", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, fontFamily: "Inter, sans-serif" }}
                  >
                    View all <ArrowRight style={{ width: 12, height: 12 }} />
                  </button>
                </Link>
              </div>

              <div>
                {displayedTasks && displayedTasks.length > 0 ? displayedTasks.slice(0, 6).map((task, i) => {
                  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed';
                  return (
                  <motion.div
                    key={task.id}
                    className="tf-table-row"
                    style={{ display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "space-between", padding: "10px 0" }}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.25 + i * 0.05 }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                      <div style={{
                        width: 7, height: 7, borderRadius: "50%", flexShrink: 0,
                        background: task.status === "completed" ? "#22c55e" : task.status === "in_progress" ? "#111827" : "#d1d5db",
                      }} />
                      <div style={{ minWidth: 0 }}>
                        <p style={{ fontSize: 13, fontWeight: 500, color: "#111827", fontFamily: "Inter, sans-serif", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 180, display: "flex", alignItems: "center" }}>
                          {task.title}
                          {isOverdue && (
                            <span style={{ fontSize: 10, background: '#fee2e2', color: '#ef4444', padding: '2px 6px', borderRadius: 4, marginLeft: 8, fontWeight: 600 }}>
                              Overdue
                            </span>
                          )}
                        </p>
                        <p style={{ fontSize: 12, color: "#9ca3af", fontFamily: "Inter, sans-serif" }}>
                          {task.dueDate ? `Due ${new Date(task.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}` : task.category || "—"}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={task.status} />
                  </motion.div>
                )}) : (
                  <div style={{ textAlign: "center", padding: "40px 0" }}>
                    <CheckCircle2 style={{ width: 32, height: 32, color: "#d1d5db", margin: "0 auto 12px" }} />
                    <p style={{ fontSize: 14, color: "#6b7280", fontFamily: "Inter, sans-serif", marginBottom: 16 }}>No tasks yet</p>
                    <Link href="/tasks">
                      <button id="btn-create-task" className="tf-btn-primary" style={{ fontSize: 13, padding: "8px 16px" }}>
                        + Create Task
                      </button>
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>

          </div>
        </div>
      </main>
    </div>
  );
}

/* ─── Skeleton ─── */
function DashboardSkeleton() {
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f9fafb" }}>
      <div className="hidden md:block" style={{ width: 256, background: "#111827", flexShrink: 0 }} />
      <div className="flex-1 md:ml-64 pt-20 pb-8 px-4 md:p-8">
        <Skeleton className="h-8 w-48 mb-8 rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
