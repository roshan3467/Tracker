import { useParams, Link } from "wouter";
import { Sidebar } from "@/components/layout/Sidebar";
import { useUserTasks, useUsers } from "@/hooks/use-tasks";
import { type Task } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, CheckCircle2, Clock, CalendarIcon } from "lucide-react";
import { format } from "date-fns";

export default function MemberDetail() {
  const { userId } = useParams<{ userId: string }>();
  const { data: users } = useUsers();
  const { data: tasks, isLoading } = useUserTasks(userId || "");
  
  const user = users?.find(u => u.id === userId);

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex">
        <Sidebar />
        <main className="flex-1 md:ml-64 lg:ml-72 pt-20 pb-8 px-4 md:p-8 flex items-center justify-center text-muted-foreground">
          Loading user details...
        </main>
      </div>
    );
  }

  const completedTasks = tasks?.filter((t: Task) => t.status === 'completed') || [];
  const pendingTasks = tasks?.filter((t: Task) => t.status !== 'completed') || [];
  const overdueTasks = pendingTasks.filter((t: Task) => t.dueDate && new Date(t.dueDate) < new Date());
  
  const totalTasks = tasks?.length || 0;
  const progress = totalTasks === 0 ? 0 : Math.round((completedTasks.length / totalTasks) * 100);

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <main className="flex-1 md:ml-64 lg:ml-72 pt-20 pb-8 px-4 md:p-8 overflow-y-auto">
        <div className="mb-6">
          <Link href="/team" className="flex items-center text-sm text-muted-foreground hover:text-primary transition-colors w-max">
            <ArrowLeft className="h-4 w-4 mr-1" /> Back to Team
          </Link>
        </div>

        <header className="mb-8 flex flex-col md:flex-row md:items-end gap-6">
          <Avatar className="h-24 w-24 border-4 border-background shadow-lg">
            <AvatarImage src={user.profileImageUrl || undefined} />
            <AvatarFallback className="text-3xl bg-primary/10 text-primary">
              {user.firstName?.[0] || ""}{user.lastName?.[0] || ""}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl font-bold font-heading">{user.firstName || 'Unknown'} {user.lastName || 'User'}</h1>
            <p className="text-muted-foreground mt-1">{user.email}</p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Completion Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-2">{progress}%</div>
              <Progress value={progress} className="h-2" />
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
                <CheckCircle2 className="h-4 w-4 mr-2 text-green-500" /> Completed Tasks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{completedTasks.length}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
                <Clock className="h-4 w-4 mr-2 text-orange-500" /> Overdue Tasks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-500">{overdueTasks.length}</div>
            </CardContent>
          </Card>
        </div>

        <h2 className="text-xl font-semibold mb-4">Assigned Tasks</h2>
        
        {isLoading ? (
          <div className="text-muted-foreground">Loading tasks...</div>
        ) : tasks?.length === 0 ? (
          <Card className="bg-muted/30 border-dashed">
            <CardContent className="p-8 text-center text-muted-foreground">
              No tasks assigned to this user yet.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tasks?.map((task: Task) => (
              <Card key={task.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{task.title}</CardTitle>
                    <span className={`text-xs px-2 py-1 rounded-full ${task.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                      {task.status.replace('_', ' ')}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{task.description || 'No description provided.'}</p>
                  <div className="flex justify-between items-center text-xs text-muted-foreground">
                    <span className="bg-secondary px-2 py-1 rounded">{task.category}</span>
                    {task.dueDate && (
                      <span className="flex items-center gap-1">
                        <CalendarIcon className="h-3 w-3" />
                        {format(new Date(task.dueDate), 'MMM d, yyyy')}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
