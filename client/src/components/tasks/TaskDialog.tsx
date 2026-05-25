import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTaskSchema } from "@shared/schema";
import { type InsertTask } from "@shared/schema";
import { useCreateTask, useUpdateTask, useUsers, useCategories, useCreateCategory, useTeams, useTeam } from "@/hooks/use-tasks";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { z } from "zod";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, Plus } from "lucide-react";
import { useState, useEffect } from "react";

interface TaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: InsertTask & { id: number }; // Existing task for editing
}

export function TaskDialog({ open, onOpenChange, task }: TaskDialogProps) {
  const { user } = useAuth();
  const { data: users } = useUsers();
  const { data: dbCategories } = useCategories();
  const createCategory = useCreateCategory();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const [showManualCategory, setShowManualCategory] = useState(false);
  const [manualCategory, setManualCategory] = useState("");

  const form = useForm<InsertTask & { sendEmail?: boolean }>({
    resolver: zodResolver(insertTaskSchema.extend({ sendEmail: z.boolean().optional() })),
    defaultValues: {
      title: "",
      description: "",
      status: "pending",
      priority: "medium",
      category: "bootcamps",
      assignedToId: user?.id || "none",
      teamId: undefined,
      sendEmail: true,
    },
  });

  // Reset form when task changes
  useEffect(() => {
    if (task) {
      form.reset({
        title: task.title,
        description: task.description || "",
        status: task.status,
        priority: task.priority || "medium",
        category: task.category,
        assignedToId: task.assignedToId || "none",
        teamId: task.teamId || undefined,
        sendEmail: true,
        dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
      });
    } else {
      form.reset({
        title: "",
        description: "",
        status: "pending",
        priority: "medium",
        category: "bootcamps",
        assignedToId: user?.id || "none",
        teamId: undefined,
        sendEmail: true,
        dueDate: undefined,
      });
    }
  }, [task, open, user, form]);

  const onSubmit = async (data: InsertTask & { sendEmail?: boolean }) => {
    // If a manual category was entered, save it first
    if (showManualCategory && manualCategory.trim()) {
      await createCategory.mutateAsync(manualCategory.trim());
      data.category = manualCategory.trim();
    }

    // Inject current user as assigner if creating
    if (!task) {
      data.assignedById = user?.id;
    }

    // Map unassigned or empty fields to null
    const sanitizedData = {
      ...data,
      assignedToId: (data.assignedToId === "none" || data.assignedToId === "" || !data.assignedToId) ? null : data.assignedToId,
      teamId: (data.teamId === undefined || (data.teamId as any) === "none") ? null : Number(data.teamId),
    };

    try {
      if (task) {
        const { sendEmail, ...updatePayload } = sanitizedData;
        await updateTask.mutateAsync({ id: task.id, data: updatePayload });
      } else {
        await createTask.mutateAsync(sanitizedData);
      }
      onOpenChange(false);
      setShowManualCategory(false);
      setManualCategory("");
    } catch (error) {
      console.error("Failed to save task", error);
    }
  };

  const isPending = createTask.isPending || updateTask.isPending || createCategory.isPending;

  const defaultCategories = [
    "bootcamps",
    "Data analytics summit",
    "orientation",
    "social media creation",
    "content creation"
  ];

  const allCategories = Array.from(new Set([
    ...defaultCategories,
    ...(dbCategories?.map((c: any) => c.name) || [])
  ]));

  const { data: teams } = useTeams();
  const selectedTeamId = form.watch("teamId");
  const { data: selectedTeamData } = useTeam(selectedTeamId || 0);

  const availableUsers = selectedTeamId && selectedTeamData 
    ? users?.filter(u => selectedTeamData.members.some((m: any) => m.userId === u.id))
    : users;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{task ? "Edit Task" : "Create New Task"}</DialogTitle>
          <DialogDescription>
            {task ? "Update task details below." : "Add a new task to your board."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Task title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    {showManualCategory ? (
                      <div className="flex gap-2">
                        <Input 
                          placeholder="Enter category" 
                          value={manualCategory}
                          onChange={(e) => {
                            setManualCategory(e.target.value);
                            field.onChange(e.target.value);
                          }}
                          autoFocus
                        />
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => {
                            setShowManualCategory(false);
                            field.onChange("bootcamps");
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Select 
                        onValueChange={(val) => {
                          if (val === "manual") {
                            setShowManualCategory(true);
                          } else {
                            field.onChange(val);
                          }
                        }} 
                        defaultValue={field.value}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {allCategories.map(cat => (
                            <SelectItem key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</SelectItem>
                          ))}
                          <SelectItem value="manual" className="text-primary font-medium">
                            <Plus className="mr-2 h-4 w-4 inline" /> Add Manually...
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priority</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value || "medium"}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select priority" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="teamId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Team</FormLabel>
                    <Select 
                      onValueChange={(v) => {
                        const val = v === "none" ? undefined : parseInt(v, 10);
                        field.onChange(val);
                        form.setValue("assignedToId", ""); // Reset assignee when team changes
                      }} 
                      value={field.value?.toString() || "none"}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select team" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">No Team</SelectItem>
                        {teams?.map((t: any) => (
                          <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="assignedToId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assign To</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || "none"}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select member" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">Unassigned</SelectItem>
                        {availableUsers?.map((u) => (
                          <SelectItem key={u.id} value={u.id}>
                            {u.firstName || u.email?.split('@')[0] || 'Unknown'} {u.lastName || ''}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="dueDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Due Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value || undefined}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          date < new Date("1900-01-01")
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Enter task details..." 
                      className="resize-none h-24" 
                      {...field}
                      value={field.value || ""} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="sendEmail"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>
                      Send email notification
                    </FormLabel>
                    <DialogDescription>
                      Notify the assigned member or all team members via email.
                    </DialogDescription>
                  </div>
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : (task ? "Update Task" : "Create Task")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
