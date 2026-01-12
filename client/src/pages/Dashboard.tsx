import { Sidebar } from "@/components/layout/Sidebar";
import { useAuth } from "@/hooks/use-auth";
import { useTasks } from "@/hooks/use-tasks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, Clock, AlertCircle, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: tasks, isLoading } = useTasks();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const completed = tasks?.filter(t => t.status === 'completed').length || 0;
  const inProgress = tasks?.filter(t => t.status === 'in_progress').length || 0;
  const pending = tasks?.filter(t => t.status === 'pending').length || 0;
  const total = tasks?.length || 0;

  // Chart data
  const data = [
    { name: 'Pending', value: pending, color: '#94a3b8' },
    { name: 'In Progress', value: inProgress, color: '#6366f1' },
    { name: 'Completed', value: completed, color: '#22c55e' },
  ];

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <main className="flex-1 md:ml-64 lg:ml-72 p-8 overflow-y-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold font-heading">
            Welcome, {user?.firstName || user?.email?.split('@')[0] || 'User'} 👋
          </h1>
          <p className="text-muted-foreground mt-2">
            Here's what's happening with your projects today.
          </p>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Tasks"
            value={total}
            icon={TrendingUp}
            className="border-l-4 border-l-primary"
          />
          <StatCard
            title="Completed"
            value={completed}
            icon={CheckCircle2}
            className="border-l-4 border-l-green-500"
          />
          <StatCard
            title="In Progress"
            value={inProgress}
            icon={Clock}
            className="border-l-4 border-l-indigo-500"
          />
          <StatCard
            title="Pending"
            value={pending}
            icon={AlertCircle}
            className="border-l-4 border-l-slate-400"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Chart Section */}
          <Card className="shadow-md border-border/50">
            <CardHeader>
              <CardTitle>Task Status Overview</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip 
                    cursor={{fill: 'transparent'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Recent Tasks */}
          <Card className="shadow-md border-border/50">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {tasks?.slice(0, 5).map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                    <div>
                      <p className="font-medium text-sm">{task.title}</p>
                      <p className="text-xs text-muted-foreground">Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}</p>
                    </div>
                    <StatusBadge status={task.status} />
                  </div>
                ))}
                {(!tasks || tasks.length === 0) && (
                  <p className="text-center text-muted-foreground text-sm py-4">No recent activity.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, className }: any) {
  return (
    <Card className={cn("shadow-sm hover:shadow-md transition-shadow", className)}>
      <CardContent className="p-6 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <h3 className="text-2xl font-bold mt-2">{value}</h3>
        </div>
        <div className="p-3 bg-muted rounded-full">
          <Icon className="w-5 h-5 text-foreground/70" />
        </div>
      </CardContent>
    </Card>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    completed: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    in_progress: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
    pending: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400",
  };
  
  const labels: Record<string, string> = {
    completed: "Completed",
    in_progress: "In Progress",
    pending: "Pending",
  };

  return (
    <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-medium", styles[status] || styles.pending)}>
      {labels[status] || status}
    </span>
  );
}

function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-background flex">
      <div className="w-64 border-r hidden md:block p-4 space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
      <div className="flex-1 p-8 space-y-8">
        <Skeleton className="h-12 w-1/3" />
        <div className="grid grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
        <Skeleton className="h-[400px] w-full rounded-xl" />
      </div>
    </div>
  );
}
