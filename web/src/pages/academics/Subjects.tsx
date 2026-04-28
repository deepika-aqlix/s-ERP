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

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://127.0.0.1:4000";

type SubjectItem = {
  id: string;
  name: string;
  code: string;
  type: "Core" | "Elective";
  classes: string;
  teachers: number;
  status: "Active" | "Inactive";
};

type FormState = {
  name: string;
  code: string;
  type: "Core" | "Elective";
  classes: string;
  teachers: string;
  status: "Active" | "Inactive";
};

const defaultFormState: FormState = {
  name: "",
  code: "",
  type: "Core",
  classes: "",
  teachers: "0",
  status: "Active",
};

function normalizeCode(value: string) {
  return value.trim().toUpperCase();
}

export default function Subjects() {
  const [items, setItems] = useState<SubjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SubjectItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<SubjectItem | null>(null);
  const [form, setForm] = useState<FormState>(defaultFormState);

  const loadItems = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/subjects`, {
        headers: { ...authHeaders() },
        credentials: "include",
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.message || "Failed to load subjects");
      setItems(payload.items || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load subjects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const columns = useMemo(
    () => [
      { key: "name" as const, label: "Subject", sortable: true },
      { key: "code" as const, label: "Code" },
      {
        key: "type" as const,
        label: "Type",
        render: (v: string) => (
          <StatusBadge status={v === "Core" ? "active" : "pending"} label={v} />
        ),
      },
      { key: "classes" as const, label: "Classes" },
      { key: "teachers" as const, label: "Teachers" },
      {
        key: "status" as const,
        label: "Status",
        render: (v: string) => (
          <StatusBadge status={v === "Active" ? "active" : "cancelled"} label={v} />
        ),
      },
      { key: "actions" as const, label: "Actions", className: "text-right" },
    ],
    []
  );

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
                  name: item.name,
                  code: item.code,
                  type: item.type,
                  classes: item.classes,
                  teachers: String(item.teachers),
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

  const totalSubjects = items.length;
  const activeSubjects = useMemo(
    () => items.filter((item) => item.status === "Active").length,
    [items]
  );

  const openCreateDialog = () => {
    setEditingItem(null);
    setForm(defaultFormState);
    setIsDialogOpen(true);
  };

  const saveItem = async () => {
    if (!form.name.trim() || !form.code.trim() || !form.classes.trim()) {
      toast.error("Name, code and classes range are required");
      return;
    }

    const codeNorm = normalizeCode(form.code);
    const duplicateCode = items.some(
      (it) => it.id !== editingItem?.id && normalizeCode(it.code) === codeNorm
    );
    if (duplicateCode) {
      toast.error("A subject with this code already exists");
      return;
    }

    setSaving(true);
    try {
      const body = {
        name: form.name.trim(),
        code: form.code.trim(),
        type: form.type,
        classes: form.classes.trim(),
        teachers: Number(form.teachers || 0),
        status: form.status,
      };

      const isEdit = Boolean(editingItem);
      const url = isEdit
        ? `${API_BASE_URL}/subjects/${editingItem?.id}`
        : `${API_BASE_URL}/subjects`;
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
      if (!response.ok) throw new Error(payload?.message || "Failed to save subject");

      if (isEdit) {
        setItems((prev) =>
          prev
            .map((item) => (item.id === editingItem?.id ? payload.item : item))
            .sort((a, b) => a.name.localeCompare(b.name))
        );
        toast.success("Subject updated");
      } else {
        setItems((prev) => [...prev, payload.item].sort((a, b) => a.name.localeCompare(b.name)));
        toast.success("Subject added");
      }

      setIsDialogOpen(false);
      setEditingItem(null);
      setForm(defaultFormState);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save subject");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteItem) return;
    setSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/subjects/${deleteItem.id}`, {
        method: "DELETE",
        headers: { ...authHeaders() },
        credentials: "include",
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.message || "Failed to delete subject");

      setItems((prev) => prev.filter((item) => item.id !== deleteItem.id));
      setDeleteItem(null);
      toast.success("Subject deleted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete subject");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader
        title="Subjects"
        subtitle="Manage subjects and assignments"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Academics" }, { label: "Subjects" }]}
        actions={<Button onClick={openCreateDialog}>+ Add Subject</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard title="Total Subjects" value={String(totalSubjects)} variant="blue" />
        <KPICard title="Active subjects" value={String(activeSubjects)} variant="green" />
      </div>
      {loading ? (
        <div className="bg-card rounded-lg border shadow-sm p-6 text-sm text-muted-foreground">
          Loading subjects...
        </div>
      ) : (
        <DataTable data={tableData} columns={columns} searchKey="name" />
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingItem ? "Edit Subject" : "Add Subject"}</DialogTitle>
            <DialogDescription>
              Subject codes must be unique. Classes field describes the offering range (e.g. 1–12).
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Subject name</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div>
              <Label>Code</Label>
              <Input
                value={form.code}
                onChange={(e) => setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                placeholder="MATH"
                maxLength={24}
              />
            </div>
            <div>
              <Label>Type</Label>
              <select
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={form.type}
                onChange={(e) =>
                  setForm((p) => ({ ...p, type: e.target.value as "Core" | "Elective" }))
                }
              >
                <option value="Core">Core</option>
                <option value="Elective">Elective</option>
              </select>
            </div>
            <div>
              <Label>Classes</Label>
              <Input
                value={form.classes}
                onChange={(e) => setForm((p) => ({ ...p, classes: e.target.value }))}
                placeholder="e.g. 1–12 or 11–12"
              />
            </div>
            <div>
              <Label>Teachers</Label>
              <Input
                type="number"
                min={0}
                value={form.teachers}
                onChange={(e) => setForm((p) => ({ ...p, teachers: e.target.value }))}
              />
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
            <AlertDialogTitle>Delete subject?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{deleteItem?.name}" ({deleteItem?.code}).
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
