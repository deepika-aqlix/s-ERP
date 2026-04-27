import { PageHeader } from "@/components/erp/PageHeader";
import { DataTable } from "@/components/erp/DataTable";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { Button } from "@/components/ui/button";

const subjects = [
  { id: 1, name: "Mathematics", code: "MATH", type: "Core", classes: "1-12", teachers: 6, status: "Active" },
  { id: 2, name: "English", code: "ENG", type: "Core", classes: "1-12", teachers: 5, status: "Active" },
  { id: 3, name: "Hindi", code: "HIN", type: "Core", classes: "1-12", teachers: 4, status: "Active" },
  { id: 4, name: "Science", code: "SCI", type: "Core", classes: "1-10", teachers: 5, status: "Active" },
  { id: 5, name: "Physics", code: "PHY", type: "Core", classes: "11-12", teachers: 2, status: "Active" },
  { id: 6, name: "Computer Science", code: "CS", type: "Elective", classes: "6-12", teachers: 2, status: "Active" },
  { id: 7, name: "Physical Education", code: "PE", type: "Core", classes: "1-12", teachers: 2, status: "Active" },
  { id: 8, name: "Art & Craft", code: "ART", type: "Elective", classes: "1-8", teachers: 1, status: "Active" },
];

const columns = [
  { key: "name" as const, label: "Subject", sortable: true },
  { key: "code" as const, label: "Code" },
  { key: "type" as const, label: "Type", render: (v: string) => <StatusBadge status={v === "Core" ? "active" : "pending"} label={v} /> },
  { key: "classes" as const, label: "Classes" },
  { key: "teachers" as const, label: "Teachers" },
  { key: "status" as const, label: "Status", render: (v: string) => <StatusBadge status="active" label={v} /> },
];

export default function Subjects() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Subjects" subtitle="Manage subjects and assignments"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Academics" }, { label: "Subjects" }]}
        actions={<Button>+ Add Subject</Button>}
      />
      <DataTable data={subjects} columns={columns} searchKey="name" />
    </div>
  );
}
