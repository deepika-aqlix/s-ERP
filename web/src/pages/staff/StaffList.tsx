import { useState } from "react";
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

const staff = [
  { id: "EMP001", name: "Dr. Meera Krishnan", dept: "Mathematics", designation: "HOD", phone: "9876543001", status: "active", joinDate: "2018-06-15", email: "meera.k@school.com" },
  { id: "EMP002", name: "Rajesh Thakur", dept: "Science", designation: "Senior Teacher", phone: "9876543002", status: "active", joinDate: "2019-04-01", email: "rajesh.t@school.com" },
  { id: "EMP003", name: "Sunita Verma", dept: "English", designation: "Teacher", phone: "9876543003", status: "active", joinDate: "2020-07-10", email: "sunita.v@school.com" },
  { id: "EMP004", name: "Anil Mehta", dept: "Hindi", designation: "Teacher", phone: "9876543004", status: "active", joinDate: "2017-01-20", email: "anil.m@school.com" },
  { id: "EMP005", name: "Pooja Sharma", dept: "Computer Science", designation: "Lab Incharge", phone: "9876543005", status: "active", joinDate: "2021-03-05", email: "pooja.s@school.com" },
  { id: "EMP006", name: "Vikram Singh", dept: "Physical Ed.", designation: "Sports Coach", phone: "9876543006", status: "active", joinDate: "2019-08-12", email: "vikram.s@school.com" },
  { id: "EMP007", name: "Neha Gupta", dept: "Admin", designation: "Front Office", phone: "9876543007", status: "active", joinDate: "2022-01-15", email: "neha.g@school.com" },
  { id: "EMP008", name: "Suresh Rao", dept: "Accounts", designation: "Accountant", phone: "9876543008", status: "active", joinDate: "2016-09-01", email: "suresh.r@school.com" },
  { id: "EMP009", name: "Kavita Jain", dept: "Science", designation: "Teacher", phone: "9876543009", status: "inactive", joinDate: "2020-11-20", email: "kavita.j@school.com" },
  { id: "EMP010", name: "Deepak Chauhan", dept: "Transport", designation: "Transport Manager", phone: "9876543010", status: "active", joinDate: "2018-02-28", email: "deepak.c@school.com" },
];

export default function StaffList() {
  const navigate = useNavigate();
  const { permissions } = useRole();
  const { toast } = useToast();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingName, setDeletingName] = useState("");

  const columns = [
    {
      key: "name", header: "Staff Member",
      render: (row: typeof staff[0]) => (
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate(`/staff/${row.id}`)}>
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">{row.name.split(" ").filter(n => n.length > 1).map(n => n[0]).join("").slice(0,2)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-medium hover:text-accent transition-colors">{row.name}</p>
            <p className="text-xs text-muted-foreground">{row.id}</p>
          </div>
        </div>
      ),
    },
    { key: "dept", header: "Department" },
    { key: "designation", header: "Designation" },
    { key: "phone", header: "Phone" },
    { key: "email", header: "Email" },
    { key: "status", header: "Status", render: (row: typeof staff[0]) => <StatusBadge status={row.status as any} /> },
    {
      key: "actions", header: "",
      render: (row: typeof staff[0]) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="ghost" size="sm" className="h-7 w-7 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => navigate(`/staff/${row.id}`)}><Eye className="h-3.5 w-3.5" />View</DropdownMenuItem>
            {permissions.canEdit && <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => navigate(`/staff/${row.id}/edit`)}><Edit className="h-3.5 w-3.5" />Edit</DropdownMenuItem>}
            {permissions.canDelete && (<><DropdownMenuSeparator /><DropdownMenuItem className="gap-2 cursor-pointer text-destructive" onClick={() => { setDeletingName(row.name); setDeleteOpen(true); }}><Trash2 className="h-3.5 w-3.5" />Delete</DropdownMenuItem></>)}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader
        title="All Staff"
        subtitle="Manage staff records, departments, and roles"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Staff" }, { label: "All Staff" }]}
        actions={permissions.canManageStaff ? <Button className="bg-accent text-accent-foreground hover:bg-orange-dark gap-1.5" onClick={() => navigate("/staff/new")}><Plus className="h-4 w-4" /> Add Staff</Button> : undefined}
      />
      <DataTable columns={columns} data={staff} searchPlaceholder="Search staff by name, department..." />
      <ConfirmDialog open={deleteOpen} onOpenChange={setDeleteOpen} title="Delete Staff" description={`Are you sure you want to delete ${deletingName}?`} confirmLabel="Delete" onConfirm={() => toast({ title: "Staff Deleted", description: `${deletingName} has been removed.` })} />
    </div>
  );
}
