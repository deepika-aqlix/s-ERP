import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/erp/PageHeader";
import { DataTable } from "@/components/erp/DataTable";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { ConfirmDialog } from "@/components/erp/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Plus, Eye, Edit, Trash2, MoreHorizontal } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useRole } from "@/contexts/RoleContext";
import { useToast } from "@/hooks/use-toast";
import { authHeaders } from "@/lib/auth";

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://127.0.0.1:4000";

type StudentListRow = {
  id: string;
  studentCode: string;
  admissionNo: string;
  fullName: string;
  classSectionId: string | null;
  className: string;
  section: string;
  rollNo: number | null;
  guardianName: string;
  phone: string;
  status: "Active" | "Inactive";
};

export default function StudentList() {
  const navigate = useNavigate();
  const { permissions } = useRole();
  const { toast } = useToast();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingStudent, setDeletingStudent] = useState<StudentListRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [students, setStudents] = useState<StudentListRow[]>([]);

  const loadStudents = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/students`, {
        headers: { ...authHeaders() },
        credentials: "include",
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.message || "Failed to load students");

      const items = (payload.items || []) as any[];
      const mapped: StudentListRow[] = items.map((s) => ({
        id: s.id,
        studentCode: s.studentCode || "",
        admissionNo: s.admissionNo || "",
        fullName: s.fullName || `${s.firstName || ""} ${s.lastName || ""}`.trim(),
        classSectionId: s.classSectionId || null,
        className: s.className || s.classSection?.className || "",
        section: s.section || "",
        rollNo: typeof s.rollNo === "number" ? s.rollNo : s.rollNo ? Number(s.rollNo) : null,
        guardianName: s.guardian?.fatherName || s.guardian?.motherName || "",
        phone: s.phone || "",
        status: (s.status as "Active" | "Inactive") || "Active",
      }));
      setStudents(mapped);
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Could not load students",
        description: e instanceof Error ? e.message : "Try again later.",
      });
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const columns = useMemo(() => [
    {
      key: "name", header: "Student",
      render: (row: StudentListRow) => (
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate(`/students/${row.id}`)}>
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
              {row.fullName
                .split(" ")
                .filter(Boolean)
                .slice(0, 2)
                .map((n) => n[0])
                .join("")
                .toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-medium hover:text-accent transition-colors">{row.fullName}</p>
            <p className="text-xs text-muted-foreground">{row.studentCode || row.admissionNo}</p>
          </div>
        </div>
      ),
    },
    { key: "class", header: "Class" },
    { key: "roll", header: "Roll No." },
    { key: "guardian", header: "Guardian" },
    { key: "phone", header: "Phone" },
    { key: "status", header: "Status", render: (row: StudentListRow) => <StatusBadge status={row.status as any} /> },
    {
      key: "actions", header: "",
      render: (row: StudentListRow) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem
              className="gap-2 cursor-pointer"
              onSelect={(e) => {
                e.preventDefault();
                navigate(`/students/${encodeURIComponent(row.id)}`);
              }}
            >
              <Eye className="h-3.5 w-3.5" />
              View
            </DropdownMenuItem>
            {permissions.canEdit && (
              <DropdownMenuItem
                className="gap-2 cursor-pointer"
                onSelect={(e) => {
                  e.preventDefault();
                  navigate(`/students/${encodeURIComponent(row.id)}/edit`);
                }}
              >
                <Edit className="h-3.5 w-3.5" />
                Edit
              </DropdownMenuItem>
            )}
            {permissions.canDelete && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="gap-2 cursor-pointer text-destructive"
                  onSelect={(e) => {
                    e.preventDefault();
                    setDeletingStudent(row);
                    setDeleteOpen(true);
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ], [navigate, permissions.canDelete, permissions.canEdit]);

  const confirmDelete = async () => {
    if (!deletingStudent) return;
    setDeleting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/students/${encodeURIComponent(deletingStudent.id)}`, {
        method: "DELETE",
        headers: { ...authHeaders() },
        credentials: "include",
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload?.message || "Failed to delete student");

      setStudents((prev) => prev.filter((s) => s.id !== deletingStudent.id));
      toast({ title: "Student Deleted", description: `${deletingStudent.fullName} has been removed.` });
      setDeleteOpen(false);
      setDeletingStudent(null);
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Delete failed",
        description: e instanceof Error ? e.message : "Could not delete student.",
      });
      throw e;
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader
        title="All Students"
        subtitle="Manage student records, enrollment, and profiles"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Students" }, { label: "All Students" }]}
        actions={
          permissions.canCreate ? (
            <Button className="bg-accent text-accent-foreground hover:bg-orange-dark gap-1.5" onClick={() => navigate("/students/new")}>
              <Plus className="h-4 w-4" /> New Admission
            </Button>
          ) : undefined
        }
      />
      {loading ? (
        <div className="bg-card rounded-lg border shadow-sm p-8 text-sm text-muted-foreground">Loading students…</div>
      ) : (
        <DataTable
          columns={columns}
          data={students.map((s) => ({
            ...s,
            name: s.fullName,
            class: [s.className, s.section].filter(Boolean).join("-") || "—",
            roll: s.rollNo ?? "—",
            guardian: s.guardianName || "—",
          }))}
          searchPlaceholder="Search students by name, ID, class..."
        />
      )}

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={(open) => {
          setDeleteOpen(open);
          if (!open) setDeletingStudent(null);
        }}
        title="Delete Student"
        description={
          deletingStudent
            ? `Are you sure you want to delete ${deletingStudent.fullName}? This action cannot be undone.`
            : ""
        }
        confirmLabel={deleting ? "Deleting..." : "Delete"}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
