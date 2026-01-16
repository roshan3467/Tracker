import { Sidebar } from "@/components/layout/Sidebar";
import { useTasks, useDeleteTask, useImportTasks, useUsers, useUpdateTask } from "@/hooks/use-tasks";
import { TaskDialog } from "@/components/tasks/TaskDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, MoreVertical, Search, Download, Upload, Filter, Calendar as CalendarIcon, Loader2, Trash2, CheckSquare, Square } from "lucide-react";
import { useState, useRef } from "react";
import { format } from "date-fns";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { useToast } from "@/hooks/use-toast";
import { type Task } from "@shared/schema";
import { useQueryClient } from "@tanstack/react-query";
import { Checkbox } from "@/components/ui/checkbox";

export default function TaskList() {
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [assigneeFilter, setAssigneeFilter] = useState<string | null>(null);
  const [selectedTasks, setSelectedTasks] = useState<number[]>([]);

  const { data: tasks, isLoading } = useTasks();
  const { data: users } = useUsers();
  const deleteTask = useDeleteTask();
  const updateTask = useUpdateTask();
  const importTasks = useImportTasks();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const queryClient = useQueryClient();

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setIsDialogOpen(true);
  };

  const handleBulkDelete = async () => {
    if (selectedTasks.length === 0) return;
    if (confirm(`Are you sure you want to delete ${selectedTasks.length} selected tasks?`)) {
      try {
        await Promise.all(selectedTasks.map(id => deleteTask.mutateAsync(id)));
        setSelectedTasks([]);
        toast({
          title: "Tasks Deleted",
          description: `Successfully deleted ${selectedTasks.length} tasks.`
        });
      } catch (err) {
        toast({
          title: "Delete Failed",
          description: "Could not delete some tasks.",
          variant: "destructive"
        });
      }
    }
  };

  const toggleTaskSelection = (taskId: number) => {
    setSelectedTasks(prev => 
      prev.includes(taskId) 
        ? prev.filter(id => id !== taskId)
        : [...prev, taskId]
    );
  };

  const toggleAllSelection = () => {
    if (filteredTasks && selectedTasks.length === filteredTasks.length) {
      setSelectedTasks([]);
    } else if (filteredTasks) {
      setSelectedTasks(filteredTasks.map(t => t.id));
    }
  };

  const handleStatusChange = async (task: Task, newStatus: string) => {
    try {
      await updateTask.mutateAsync({
        id: task.id,
        data: { status: newStatus }
      });
      toast({
        title: "Status Updated",
        description: `Task "${task.title}" is now ${newStatus.replace('_', ' ')}.`
      });
    } catch (err) {
      toast({
        title: "Update Failed",
        description: "Could not update task status.",
        variant: "destructive"
      });
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this task?")) {
      await deleteTask.mutateAsync(id);
    }
  };

  const handleExport = () => {
    if (!tasks || !users) return;
    const csv = Papa.unparse(tasks.map((t) => {
      const assignedToUser = users.find(u => u.id === t.assignedToId);
      const assignedByUser = users.find(u => u.id === t.assignedById);
      return {
        "Title": t.title || "Untitled",
        "Status": (t.status || "pending").replace('_', ' '),
        "Priority": t.priority || "medium",
        "Category": t.category || "General",
        "Assigned To": assignedToUser ? `${assignedToUser.firstName || assignedToUser.email?.split('@')[0] || 'Unknown'} ${assignedToUser.lastName || ''}`.trim() : "Unassigned",
        "Assigned By": assignedByUser ? `${assignedByUser.firstName || assignedByUser.lastName || 'Unknown'} ${assignedByUser.lastName || ''}`.trim() : "Unknown",
        "Due Date": t.dueDate ? format(new Date(t.dueDate), "yyyy-MM-dd") : ""
      };
    }));
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "tasks_export.csv");
    link.click();
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.xls');

    if (isExcel) {
      const reader = new FileReader();
      reader.onload = async (evt) => {
        try {
          const bstr = evt.target?.result;
          const wb = XLSX.read(bstr, { type: 'binary' });
          const wsname = wb.SheetNames[0];
          const ws = wb.Sheets[wsname];
          const data = XLSX.utils.sheet_to_json(ws);
          processImportData(data);
        } catch (err) {
          handleImportError(err);
        }
      };
      reader.readAsBinaryString(file);
    } else {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: async (results) => {
          processImportData(results.data);
        }
      });
    }
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const processImportData = async (data: any[]) => {
    try {
      const parsedTasks = data.map((row: any) => {
        // Map Excel-style headers to schema keys
        const title = row.Title || row.title || row.task || "Untitled Task";
        const description = row.Description || row.description || "";
        const category = row.Category || row.category || "Work";
        
        // Normalize status and priority
        let status = (row.Status || row.status || "pending").toString().toLowerCase().replace(' ', '_');
        if (!["pending", "in_progress", "completed"].includes(status)) status = "pending";
        
        let priority = (row.Priority || row.priority || "medium").toString().toLowerCase();
        if (!["low", "medium", "high", "urgent"].includes(priority)) priority = "medium";

        // Assignee mapping
        const assignedToName = row["Assigned To"] || row.assignedTo || row.assigned_to;
        let assignedToId: string | undefined = undefined;
        if (assignedToName && users) {
          const user = users.find(u => {
            const fullName = `${u.firstName || ""} ${u.lastName || ""}`.trim().toLowerCase();
            const emailPrefix = u.email?.split('@')[0].toLowerCase();
            const searchName = assignedToName.toString().toLowerCase();
            return fullName.includes(searchName) || emailPrefix === searchName;
          });
          if (user) assignedToId = user.id;
        }

        // Date parsing (handle Excel serial dates and string dates)
        let dueDate: Date | undefined = undefined;
        const rawDate = row["Due Date"] || row.dueDate || row.due_date;
        if (rawDate) {
          if (typeof rawDate === 'number') {
            // Excel serial date
            dueDate = new Date((rawDate - 25569) * 86400 * 1000);
          } else {
            dueDate = new Date(rawDate);
          }
        }
        
        return {
          title,
          description,
          category,
          status,
          priority,
          assignedToId,
          dueDate: (dueDate && !isNaN(dueDate.getTime())) ? dueDate : undefined
        };
      });
      
      await importTasks.mutateAsync(parsedTasks);
      toast({
        title: "Import Successful",
        description: `Imported ${parsedTasks.length} tasks successfully.`
      });
    } catch (err) {
      handleImportError(err);
    }
  };

  const handleImportError = (err: any) => {
    console.error("Import error", err);
    toast({
      title: "Import Error",
      description: "Failed to parse file. Please check the format.",
      variant: "destructive"
    });
  };

  const categories = Array.from(new Set([
    "bootcamps",
    "Data analytics summit",
    "orientation",
    "social media creation",
    "content creation",
    ...(tasks?.map(t => t.category) || [])
  ])).filter(Boolean);

  const filteredTasks = tasks?.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase()) || 
                          t.description?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter ? t.category === categoryFilter : true;
    const matchesStatus = statusFilter ? t.status === statusFilter : true;
    const matchesAssignee = assigneeFilter ? t.assignedToId === assigneeFilter : true;
    return matchesSearch && matchesCategory && matchesStatus && matchesAssignee;
  });

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <main className="flex-1 md:ml-64 lg:ml-72 p-8 overflow-y-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold font-heading">Tasks</h1>
            <p className="text-muted-foreground mt-1">Manage and track your team's workload.</p>
          </div>
          
          <div className="flex gap-2">
            {selectedTasks.length > 0 && (
              <Button variant="destructive" onClick={handleBulkDelete}>
                <Trash2 className="mr-2 h-4 w-4" /> Delete ({selectedTasks.length})
              </Button>
            )}
            <Button variant="outline" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" /> Export
            </Button>
            <Button variant="outline" onClick={handleImportClick} disabled={importTasks.isPending}>
              {importTasks.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />} 
              Import
            </Button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".csv,.xlsx,.xls" 
              onChange={handleFileChange} 
            />
            <Button onClick={() => { setEditingTask(undefined); setIsDialogOpen(true); }}>
              <Plus className="mr-2 h-4 w-4" /> New Task
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-6">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search tasks..." 
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className={categoryFilter ? "bg-primary/10 border-primary text-primary" : ""}>
                <Filter className="mr-2 h-4 w-4" /> 
                {categoryFilter || "Category"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setCategoryFilter(null)}>All Categories</DropdownMenuItem>
              {categories.map(cat => (
                <DropdownMenuItem key={cat} onClick={() => setCategoryFilter(cat)}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className={statusFilter ? "bg-primary/10 border-primary text-primary" : ""}>
                <Filter className="mr-2 h-4 w-4" /> 
                {statusFilter ? statusFilter.replace('_', ' ').charAt(0).toUpperCase() + statusFilter.replace('_', ' ').slice(1) : "Status"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setStatusFilter(null)}>All Statuses</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("pending")}>Pending</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("in_progress")}>In Progress</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("completed")}>Completed</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className={assigneeFilter ? "bg-primary/10 border-primary text-primary" : ""}>
                <Filter className="mr-2 h-4 w-4" /> 
                {assigneeFilter ? users?.find(u => u.id === assigneeFilter)?.firstName || users?.find(u => u.id === assigneeFilter)?.email?.split('@')[0] || "Assignee" : "Assignee"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setAssigneeFilter(null)}>All Members</DropdownMenuItem>
              {users?.map(u => (
                <DropdownMenuItem key={u.id} onClick={() => setAssigneeFilter(u.id)}>
                  {u.firstName || u.email?.split('@')[0] || 'Unknown'} {u.lastName || ''}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Tasks Table */}
        <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30 hover:bg-muted/30">
                <TableHead className="w-[40px]">
                  <Checkbox 
                    checked={filteredTasks && filteredTasks.length > 0 && selectedTasks.length === filteredTasks.length}
                    onCheckedChange={toggleAllSelection}
                  />
                </TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Assigned To</TableHead>
                <TableHead>Assigned By</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                  </TableCell>
                </TableRow>
              ) : filteredTasks?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                    No tasks found. Create one to get started!
                  </TableCell>
                </TableRow>
              ) : (
                filteredTasks?.map((task) => (
                  <TableRow key={task.id} className="group">
                    <TableCell>
                      <Checkbox 
                        checked={selectedTasks.includes(task.id)}
                        onCheckedChange={() => toggleTaskSelection(task.id)}
                      />
                    </TableCell>
                    <TableCell className="font-medium">
                      <div>{task.title}</div>
                      {task.description && (
                        <div className="text-xs text-muted-foreground truncate max-w-[200px]">{task.description}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="p-0 hover:bg-transparent">
                            <StatusBadge status={task.status} />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                          <DropdownMenuItem onClick={() => handleStatusChange(task, "pending")}>Pending</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleStatusChange(task, "in_progress")}>In Progress</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleStatusChange(task, "completed")}>Completed</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                    <TableCell>
                      <PriorityBadge priority={task.priority} />
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-normal">{task.category}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {(() => {
                          const toUser = users?.find(u => u.id === task.assignedToId);
                          return toUser ? `${toUser.firstName || toUser.email?.split('@')[0] || 'Unknown'} ${toUser.lastName || ''}` : '-';
                        })()}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {(() => {
                          const byUser = users?.find(u => u.id === task.assignedById);
                          return byUser ? `${byUser.firstName || byUser.email?.split('@')[0] || 'Unknown'} ${byUser.lastName || ''}` : '-';
                        })()}
                      </div>
                    </TableCell>
                    <TableCell>
                      {task.dueDate ? (
                        <div className="flex items-center text-sm text-muted-foreground">
                          <CalendarIcon className="mr-2 h-3 w-3" />
                          {format(new Date(task.dueDate), "MMM d")}
                        </div>
                      ) : (
                        <span className="text-muted-foreground/50 text-sm">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(task)}>Edit</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(task.id)}>Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </main>

      <TaskDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        task={editingTask}
      />
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    completed: "bg-green-100 text-green-700 border-green-200",
    in_progress: "bg-indigo-100 text-indigo-700 border-indigo-200",
    pending: "bg-slate-100 text-slate-700 border-slate-200",
  };
  const labels: Record<string, string> = {
    completed: "Completed",
    in_progress: "In Progress",
    pending: "Pending",
  };
  return (
    <Badge variant="outline" className={`${styles[status] || styles.pending} border font-medium`}>
      {labels[status] || status}
    </Badge>
  );
}

function PriorityBadge({ priority }: { priority: string | null }) {
  const p = priority || "medium";
  const colors: Record<string, string> = {
    urgent: "text-red-600 bg-red-50",
    high: "text-orange-600 bg-orange-50",
    medium: "text-blue-600 bg-blue-50",
    low: "text-slate-600 bg-slate-50",
  };
  return (
    <span className={`text-xs px-2 py-1 rounded-md font-medium capitalize ${colors[p]}`}>
      {p}
    </span>
  );
}
