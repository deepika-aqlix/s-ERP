import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/erp/PageHeader";
import { DataTable } from "@/components/erp/DataTable";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { Button } from "@/components/ui/button";
import { KPICard } from "@/components/erp/KPICard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { Pencil, Trash2 } from "lucide-react";
import { authHeaders } from "@/lib/auth";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://127.0.0.1:4000";

type ClassSectionItem = {
  id: string;
  class: string;
  sections: string;
  classTeacher: string;
  totalStudents: number;
  capacity: number;
  status: "Active" | "Inactive";
};

type FormState = {
  class: string;
  sections: string;
  classTeacher: string;
  totalStudents: string;
  capacity: string;
  status: "Active" | "Inactive";
};

type StaffOption = {
  id: string;
  fullName: string;
};

const defaultFormState: FormState = {
  class: "",
  sections: "",
  classTeacher: "",
  totalStudents: "0",
  capacity: "40",
  status: "Active",
};

/** Matches server: uppercase tokens, no spaces, sort order-insensitive for duplicate checks. */
function normalizeSectionsValue(value: string) {
  return value
    .split(",")
    .map((part) => part.replace(/\s/g, "").toUpperCase())
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b))
    .join(",");
}

/** Live formatting: uppercase each comma-separated segment and drop spaces inside segments. */
function formatSectionsInput(raw: string) {
  return raw.split(",").map((segment) => segment.replace(/\s/g, "").toUpperCase()).join(",");
}

const columns = [
  { key: "class" as const, label: "Class", sortable: true },
  { key: "sections" as const, label: "Sections" },
  { key: "classTeacher" as const, label: "Class Teacher" },
  { key: "totalStudents" as const, label: "Students" },
  { key: "capacity" as const, label: "Capacity" },
  {
    key: "status" as const,
    label: "Status",
    render: (v: string) => (
      <StatusBadge status={v === "Active" ? "active" : "cancelled"} label={v} />
    ),
  },
  { key: "actions" as const, label: "Actions", className: "text-right" },
];

export default function ClassesSections() {
  const [items, setItems] = useState<ClassSectionItem[]>([]);
  const [staffOptions, setStaffOptions] = useState<StaffOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ClassSectionItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<ClassSectionItem | null>(null);
  const [form, setForm] = useState<FormState>(defaultFormState);
  const [teacherFocused, setTeacherFocused] = useState(false);

  const loadItems = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/class-sections`, {
        headers: { ...authHeaders() },
        credentials: "include",
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.message || "Failed to load class records");
      setItems(payload.items || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load class records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  useEffect(() => {
    const loadStaff = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/staff`, {
          headers: { ...authHeaders() },
          credentials: "include",
        });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload?.message || "Failed to load staff");
        const mapped = ((payload.items || []) as any[])
          .map((s) => ({ id: s.id, fullName: s.fullName }))
          .filter((s) => s.fullName);
        setStaffOptions(mapped);
      } catch {
        setStaffOptions([]);
      }
    };
    loadStaff();
  }, []);

  const filteredTeachers = useMemo(() => {
    const query = form.classTeacher.trim().toLowerCase();
    const base = query
      ? staffOptions.filter((s) => s.fullName.toLowerCase().includes(query))
      : staffOptions;
    return base.slice(0, 8);
  }, [form.classTeacher, staffOptions]);

  const tableData = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        actions: (
          <div className="flex items-center justify-end gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => {
                setEditingItem(item);
                setForm({
                  class: item.class,
                  sections: item.sections,
                  classTeacher: item.classTeacher,
                  totalStudents: String(item.totalStudents),
                  capacity: String(item.capacity),
                  status: item.status,
                });
                setIsDialogOpen(true);
              }}
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive"
              onClick={() => setDeleteItem(item)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        ),
      })),
    [items]
  );

  const totalClasses = items.length;
  const totalSections = useMemo(
    () =>
      items.reduce((sum, item) => {
        const count = item.sections
          .split(",")
          .map((value) => value.replace(/\s/g, "").trim())
          .filter(Boolean).length;
        return sum + (count || 1);
      }, 0),
    [items]
  );
  const totalStudents = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.totalStudents || 0), 0),
    [items]
  );
  const avgPerSection = totalSections > 0 ? Math.round(totalStudents / totalSections) : 0;

  const openCreateDialog = () => {
    setEditingItem(null);
    setForm(defaultFormState);
    setIsDialogOpen(true);
  };

  const saveItem = async () => {
    if (!form.class.trim() || !form.sections.trim() || !form.classTeacher.trim()) {
      toast.error("Class, sections and class teacher are required");
      return;
    }

    const classNorm = form.class.trim();
    const sectionsNorm = normalizeSectionsValue(form.sections);
    const duplicate = items.some(
      (it) =>
        it.id !== editingItem?.id &&
        it.class.trim() === classNorm &&
        normalizeSectionsValue(it.sections) === sectionsNorm
    );
    if (duplicate) {
      toast.error("A record with this class and section combination already exists");
      return;
    }

    setSaving(true);
    try {
      const body = {
        className: form.class.trim(),
        sections: formatSectionsInput(form.sections),
        classTeacher: form.classTeacher.trim(),
        totalStudents: Number(form.totalStudents || 0),
        capacity: Number(form.capacity || 0),
        status: form.status,
      };

      const isEdit = Boolean(editingItem);
      const url = isEdit
        ? `${API_BASE_URL}/class-sections/${editingItem?.id}`
        : `${API_BASE_URL}/class-sections`;
      const method = isEdit ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.message || "Failed to save class record");

      if (isEdit) {
        setItems((prev) =>
          prev
            .map((item) => (item.id === editingItem?.id ? payload.item : item))
            .sort((a, b) => a.class.localeCompare(b.class))
        );
        toast.success("Class updated");
      } else {
        setItems((prev) => [...prev, payload.item].sort((a, b) => a.class.localeCompare(b.class)));
        toast.success("Class added");
      }

      setIsDialogOpen(false);
      setEditingItem(null);
      setForm(defaultFormState);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save class record");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteItem) return;
    setSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/class-sections/${deleteItem.id}`, {
        method: "DELETE",
        headers: { ...authHeaders() },
        credentials: "include",
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.message || "Failed to delete class record");

      setItems((prev) => prev.filter((item) => item.id !== deleteItem.id));
      setDeleteItem(null);
      toast.success("Class deleted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete class record");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Classes & Sections" subtitle="Manage class structure and sections"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Academics" }, { label: "Classes & Sections" }]}
        actions={<Button onClick={openCreateDialog}>+ Add Class</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard title="Total Classes" value={String(totalClasses)} variant="blue" />
        <KPICard title="Total Sections" value={String(totalSections)} variant="default" />
        <KPICard title="Total Students" value={String(totalStudents)} variant="green" />
        <KPICard title="Avg per Section" value={String(avgPerSection)} variant="amber" />
      </div>
      {loading ? (
        <div className="bg-card rounded-lg border shadow-sm p-6 text-sm text-muted-foreground">
          Loading classes...
        </div>
      ) : (
        <DataTable data={tableData} columns={columns} searchKey="class" />
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingItem ? "Edit Class" : "Add Class"}</DialogTitle>
            <DialogDescription>Manage class structure and section capacity details.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Class</Label>
              <Input value={form.class} onChange={(e) => setForm((p) => ({ ...p, class: e.target.value }))} />
            </div>
            <div>
              <Label>Sections</Label>
              <Input
                value={form.sections}
                onChange={(e) =>
                  setForm((p) => ({ ...p, sections: formatSectionsInput(e.target.value) }))
                }
                placeholder="A,B,C"
              />
            </div>
            <div>
              <Label>Class Teacher</Label>
              <div className="relative">
                <Input
                  value={form.classTeacher}
                  onFocus={() => setTeacherFocused(true)}
                  onBlur={() => setTimeout(() => setTeacherFocused(false), 120)}
                  onChange={(e) => setForm((p) => ({ ...p, classTeacher: e.target.value }))}
                  placeholder="Type to search staff..."
                />
                {teacherFocused && filteredTeachers.length > 0 && (
                  <div className="absolute z-20 mt-1 w-full rounded-md border bg-popover shadow-md max-h-56 overflow-auto">
                    {filteredTeachers.map((staff) => (
                      <button
                        key={staff.id}
                        type="button"
                        className="w-full text-left px-3 py-2 text-sm hover:bg-muted"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setForm((p) => ({ ...p, classTeacher: staff.fullName }));
                          setTeacherFocused(false);
                        }}
                      >
                        {staff.fullName}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>Total Students</Label>
                <Input
                  type="number"
                  value={form.totalStudents}
                  onChange={(e) => setForm((p) => ({ ...p, totalStudents: e.target.value }))}
                />
              </div>
              <div>
                <Label>Capacity</Label>
                <Input
                  type="number"
                  value={form.capacity}
                  onChange={(e) => setForm((p) => ({ ...p, capacity: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <Label>Status</Label>
              <select
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({ ...p, status: e.target.value as "Active" | "Inactive" }))
                }
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={saveItem} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteItem} onOpenChange={(open) => !open && setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete class?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{deleteItem?.class}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(e) => {
                e.preventDefault();
                confirmDelete();
              }}
              disabled={saving}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
