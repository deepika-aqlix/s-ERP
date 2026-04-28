import { useCallback, useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/erp/PageHeader";
import { DataTable } from "@/components/erp/DataTable";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { ConfirmDialog } from "@/components/erp/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Plus, Eye, Edit, Trash2, MoreHorizontal } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRole } from "@/contexts/RoleContext";
import { useToast } from "@/hooks/use-toast";
import { authHeaders } from "@/lib/auth";

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://127.0.0.1:4000";

export type StaffListRow = {
  id: string;
  employeeCode: string;
  fullName: string;
  department: string;
  designation: string;
  phone: string;
  email: string;
  joinDate: string;
  status: "Active" | "Inactive";
};

function initials(name: string) {
  const parts = name.split(/\s+/).filter((p) => p.length > 0);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function StaffList() {
  const navigate = useNavigate();
  const { permissions } = useRole();
  const { toast } = useToast();

  const [staff, setStaff] = useState<StaffListRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingRow, setDeletingRow] = useState<StaffListRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openStaffDetail = useCallback(
    (staffId: string) => {
      if (!staffId) {
        toast({
          variant: "destructive",
          title: "Could not open profile",
          description: "Staff id is missing.",
        });
        return;
      }
      navigate(`/staff/${encodeURIComponent(staffId)}`);
    },
    [navigate, toast]
  );

  const loadStaff = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/staff`, {
        headers: { ...authHeaders() },
        credentials: "include",
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.message || "Failed to load staff");

      const items = (payload.items || []) as {
        id: string;
        employeeCode: string;
        fullName: string;
        department: string;
        designation: string;
        phone: string;
        email: string;
        joinDate: string;
        status: "Active" | "Inactive";
      }[];

      setStaff(
        items.map((item) => ({
          id: item.id,
          employeeCode: item.employeeCode,
          fullName: item.fullName,
          department: item.department ?? "",
          designation: item.designation ?? "",
          phone: item.phone,
          email: item.email,
          joinDate: item.joinDate ?? "",
          status: item.status,
        }))
      );
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Could not load staff",
        description: e instanceof Error ? e.message : "Try again later.",
      });
      setStaff([]);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  const columns = useMemo(
    () => [
      {
        key: "fullName",
        header: "Staff Member",
        render: (row: StaffListRow) => (
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => openStaffDetail(row.id)}
          >
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
                {initials(row.fullName)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium hover:text-accent transition-colors">{row.fullName}</p>
              <p className="text-xs text-muted-foreground">{row.employeeCode}</p>
            </div>
          </div>
        ),
      },
      { key: "department", header: "Department" },
      { key: "designation", header: "Designation" },
      { key: "phone", header: "Phone" },
      { key: "email", header: "Email" },
      {
        key: "status",
        header: "Status",
        render: (row: StaffListRow) => (
          <StatusBadge
            status={row.status === "Active" ? "active" : "inactive"}
            label={row.status}
          />
        ),
      },
      {
        key: "actions",
        header: "",
        className: "text-right w-[52px]",
        render: (row: StaffListRow) => (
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
                asChild
                className="gap-2 cursor-pointer"
              >
                <Link to={`/staff/${encodeURIComponent(row.id)}`}>
                  <Eye className="h-3.5 w-3.5" />
                  View
                </Link>
              </DropdownMenuItem>
              {permissions.canEdit && (
                <DropdownMenuItem
                  asChild
                  className="gap-2 cursor-pointer"
                >
                  <Link to={`/staff/${encodeURIComponent(row.id)}/edit`}>
                    <Edit className="h-3.5 w-3.5" />
                    Edit
                  </Link>
                </DropdownMenuItem>
              )}
              {permissions.canDelete && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="gap-2 cursor-pointer text-destructive"
                    onClick={() => {
                      setDeletingRow(row);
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
    ],
    [openStaffDetail, permissions.canDelete, permissions.canEdit]
  );

  const handleConfirmDelete = async () => {
    if (!deletingRow) return;
    setDeleting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/staff/${deletingRow.id}`, {
        method: "DELETE",
        headers: { ...authHeaders() },
        credentials: "include",
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload?.message || "Failed to delete staff");

      setStaff((prev) => prev.filter((s) => s.id !== deletingRow.id));
      toast({ title: "Staff deleted", description: `${deletingRow.fullName} has been removed.` });
      setDeleteOpen(false);
      setDeletingRow(null);
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Delete failed",
        description: e instanceof Error ? e.message : "Could not delete staff.",
      });
      throw e;
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader
        title="All Staff"
        subtitle="Manage staff records, departments, and roles"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Staff" }, { label: "All Staff" }]}
        actions={
          permissions.canManageStaff ? (
            <Button
              className="bg-accent text-accent-foreground hover:bg-orange-dark gap-1.5"
              onClick={() => navigate("/staff/new")}
            >
              <Plus className="h-4 w-4" /> Add Staff
            </Button>
          ) : undefined
        }
      />
      {loading ? (
        <div className="bg-card rounded-lg border shadow-sm p-8 text-sm text-muted-foreground">
          Loading staff…
        </div>
      ) : staff.length === 0 ? (
        <div className="bg-card rounded-lg border shadow-sm p-8 text-sm text-muted-foreground text-center">
          No staff yet. Click <span className="font-medium text-foreground">Add Staff</span> to create your first record.
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={staff}
          searchPlaceholder="Search by name, department, email, phone…"
        />
      )}
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={(open) => {
          setDeleteOpen(open);
          if (!open) setDeletingRow(null);
        }}
        title="Delete staff?"
        description={
          deletingRow
            ? `Are you sure you want to delete ${deletingRow.fullName} (${deletingRow.employeeCode})? This cannot be undone.`
            : ""
        }
        confirmLabel={deleting ? "Deleting…" : "Delete"}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
