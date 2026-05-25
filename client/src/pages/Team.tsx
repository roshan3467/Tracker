import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { useTeams, useCreateTeam, useUsers, useAddTeamMember, useTeam, useRemoveTeamMember } from "@/hooks/use-tasks";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Mail, Trash2, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Team() {
  const { data: teams, isLoading: isLoadingTeams } = useTeams();
  const { data: users } = useUsers();
  const createTeam = useCreateTeam();
  const [newTeamName, setNewTeamName] = useState("");
  const [newTeamDesc, setNewTeamDesc] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName) return;
    createTeam.mutate({ name: newTeamName, description: newTeamDesc }, {
      onSuccess: () => {
        setIsDialogOpen(false);
        setNewTeamName("");
        setNewTeamDesc("");
      }
    });
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <main className="flex-1 md:ml-64 lg:ml-72 pt-20 pb-8 px-4 md:p-8 overflow-y-auto">
        <header className="mb-8 flex flex-col md:flex-row justify-between md:items-end gap-4">
          <div>
            <h1 className="text-3xl font-bold font-heading">Teams</h1>
            <p className="text-muted-foreground mt-1">Manage your workspace teams and members.</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> New Team</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Team</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateTeam} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Team Name</label>
                  <Input value={newTeamName} onChange={e => setNewTeamName(e.target.value)} required placeholder="e.g. Engineering" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Description</label>
                  <Input value={newTeamDesc} onChange={e => setNewTeamDesc(e.target.value)} placeholder="e.g. Frontend and Backend developers" />
                </div>
                <Button type="submit" disabled={createTeam.isPending} className="w-full">Create Team</Button>
              </form>
            </DialogContent>
          </Dialog>
        </header>

        {isLoadingTeams ? (
          <div className="space-y-8">
            {[1, 2].map(i => <TeamSkeleton key={i} />)}
          </div>
        ) : teams?.length === 0 ? (
          <Card className="bg-muted/30 border-dashed">
            <CardContent className="p-12 text-center text-muted-foreground flex flex-col items-center">
              <Users className="h-12 w-12 mb-4 text-muted-foreground/50" />
              <h3 className="text-xl font-bold mb-2">No Teams Yet</h3>
              <p className="mb-6">Create a team to start grouping your members.</p>
              <Button onClick={() => setIsDialogOpen(true)}>Create First Team</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {teams?.map((team: any) => (
              <TeamSection key={team.id} team={team} users={users || []} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function TeamSection({ team, users }: { team: any, users: any[] }) {
  const { data: teamData, isLoading } = useTeam(team.id);
  const addMember = useAddTeamMember();
  const removeMember = useRemoveTeamMember();
  const [selectedUser, setSelectedUser] = useState<string>("");

  const members = teamData?.members || [];
  
  // Filter out users that are already in the team
  const availableUsers = users.filter(u => !members.some((m: any) => m.userId === u.id));

  const handleAddMember = () => {
    if (!selectedUser) return;
    addMember.mutate({ teamId: team.id, userId: selectedUser }, {
      onSuccess: () => setSelectedUser("")
    });
  };

  const handleRemoveMember = (userId: string, name: string) => {
    if (confirm(`Remove ${name} from ${team.name}?`)) {
      removeMember.mutate({ teamId: team.id, userId });
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-col md:flex-row md:items-start justify-between bg-muted/20 border-b gap-4">
        <div>
          <CardTitle className="text-xl flex items-center gap-2">
            {team.name}
            <span className="text-xs font-normal bg-secondary px-2 py-0.5 rounded-full text-muted-foreground">
              {members.length} members
            </span>
          </CardTitle>
          {team.description && <CardDescription className="mt-1">{team.description}</CardDescription>}
        </div>
        <div className="flex gap-2 items-center">
          <Select value={selectedUser} onValueChange={setSelectedUser}>
            <SelectTrigger className="w-[180px] h-9">
              <SelectValue placeholder="Add member..." />
            </SelectTrigger>
            <SelectContent>
              {availableUsers.map(u => (
                <SelectItem key={u.id} value={u.id}>{u.firstName || u.email} {u.lastName}</SelectItem>
              ))}
              {availableUsers.length === 0 && <SelectItem value="none" disabled>No users available</SelectItem>}
            </SelectContent>
          </Select>
          <Button size="sm" onClick={handleAddMember} disabled={!selectedUser || selectedUser === "none" || addMember.isPending}>
            Add
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : members.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">No members in this team yet.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {members.map((member: any) => {
              const user = users.find(u => u.id === member.userId);
              if (!user) return null;
              
              return (
                <div key={member.id} className="group relative h-full">
                  <Link href={`/member/${user.id}`}>
                    <Card className="hover-lift hover:shadow-md transition-all cursor-pointer h-full">
                      <CardContent className="p-4 flex items-center gap-4">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={user.profileImageUrl || undefined} />
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {user.firstName?.[0] || ""}{user.lastName?.[0] || ""}
                          </AvatarFallback>
                        </Avatar>
                        <div className="overflow-hidden">
                          <h4 className="font-semibold truncate text-sm">{user.firstName || 'Unknown'} {user.lastName || 'User'}</h4>
                          <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5 truncate">
                            <Mail className="h-3 w-3 shrink-0" />
                            <span className="truncate">{user.email}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="absolute -top-2 -right-2 h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity bg-destructive text-destructive-foreground hover:bg-destructive/90 hover:text-destructive-foreground shadow-sm"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleRemoveMember(user.id, `${user.firstName || user.email} ${user.lastName || ''}`);
                    }}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function TeamSkeleton() {
  return (
    <Card>
      <CardHeader className="bg-muted/20 border-b pb-4">
        <Skeleton className="h-6 w-48 mb-2" />
        <Skeleton className="h-4 w-64" />
      </CardHeader>
      <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full" />)}
      </CardContent>
    </Card>
  );
}
