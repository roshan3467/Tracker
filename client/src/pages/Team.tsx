import { Sidebar } from "@/components/layout/Sidebar";
import { useUsers, useDeleteUser } from "@/hooks/use-tasks";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Mail, Calendar, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";

export default function Team() {
  const { data: users, isLoading } = useUsers();
  const deleteUser = useDeleteUser();

  const handleDeleteUser = (id: string, name: string | null) => {
    if (confirm(`Are you sure you want to remove ${name || 'this member'} from the team?`)) {
      deleteUser.mutate(id);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <main className="flex-1 md:ml-64 lg:ml-72 p-8 overflow-y-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold font-heading">Team</h1>
          <p className="text-muted-foreground mt-1">Collaborate with your workspace members.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            [1, 2, 3].map(i => <TeamMemberSkeleton key={i} />)
          ) : (
            users?.map(user => (
              <Card key={user.id} className="hover-lift hover:shadow-md transition-all group relative">
                <CardContent className="p-6 flex flex-col items-center text-center">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => handleDeleteUser(user.id, user.firstName || user.email)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <Avatar className="h-20 w-20 mb-4 border-4 border-background shadow-lg">
                    <AvatarImage src={user.profileImageUrl || undefined} />
                    <AvatarFallback className="text-xl bg-primary/10 text-primary">
                      {user.firstName?.[0]}{user.lastName?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <h3 className="font-bold text-lg">{user.firstName} {user.lastName}</h3>
                  <div className="flex items-center text-muted-foreground text-sm mt-1 gap-2">
                    <Mail className="h-3 w-3" />
                    {user.email}
                  </div>
                  
                  <div className="mt-6 w-full pt-6 border-t flex justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      Joined {user.createdAt ? format(new Date(user.createdAt), "MMM yyyy") : "N/A"}
                    </div>
                    <div>Member</div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

function TeamMemberSkeleton() {
  return (
    <Card>
      <CardContent className="p-6 flex flex-col items-center">
        <Skeleton className="h-20 w-20 rounded-full mb-4" />
        <Skeleton className="h-6 w-32 mb-2" />
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-px w-full mt-6 mb-4" />
        <div className="flex justify-between w-full">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-12" />
        </div>
      </CardContent>
    </Card>
  );
}
