import { PageHeader } from "@/components/erp/PageHeader";
import { DataTable } from "@/components/erp/DataTable";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { Button } from "@/components/ui/button";

const templates = [
  { id: 1, name: "Fee Reminder", channel: "WhatsApp", category: "Finance", variables: "{{name}}, {{amount}}, {{due_date}}", lastUsed: "01 Apr 2026", status: "Active" },
  { id: 2, name: "Attendance Alert", channel: "SMS", category: "Attendance", variables: "{{name}}, {{date}}", lastUsed: "03 Apr 2026", status: "Active" },
  { id: 3, name: "Exam Schedule", channel: "Email", category: "Exams", variables: "{{name}}, {{exam}}, {{date}}", lastUsed: "25 Mar 2026", status: "Active" },
  { id: 4, name: "PTM Invitation", channel: "WhatsApp", category: "Events", variables: "{{name}}, {{date}}, {{time}}", lastUsed: "20 Mar 2026", status: "Active" },
  { id: 5, name: "Bus Route Change", channel: "SMS", category: "Transport", variables: "{{name}}, {{route}}, {{time}}", lastUsed: "15 Mar 2026", status: "Draft" },
  { id: 6, name: "Welcome Message", channel: "Email", category: "Admission", variables: "{{name}}, {{class}}", lastUsed: "10 Mar 2026", status: "Active" },
];

const columns = [
  { key: "name" as const, label: "Template Name", sortable: true },
  { key: "channel" as const, label: "Channel" },
  { key: "category" as const, label: "Category" },
  { key: "variables" as const, label: "Variables" },
  { key: "lastUsed" as const, label: "Last Used" },
  { key: "status" as const, label: "Status", render: (v: string) => <StatusBadge status={v === "Active" ? "active" : "draft"} label={v} /> },
];

export default function Templates() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Message Templates" subtitle="Manage communication templates"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Communication" }, { label: "Templates" }]}
        actions={<Button>+ Create Template</Button>}
      />
      <DataTable data={templates} columns={columns} searchKey="name" />
    </div>
  );
}
