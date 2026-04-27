import { PageHeader } from "@/components/erp/PageHeader";
import { DataTable } from "@/components/erp/DataTable";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { KPICard } from "@/components/erp/KPICard";
import { Button } from "@/components/ui/button";

const tickets = [
  { id: 1, ticketNo: "TKT-0042", subject: "AC not working in Class 10-A", raisedBy: "Mr. Thakur", category: "Maintenance", priority: "High", assignedTo: "Facility Team", created: "02 Apr 2026", status: "Open" },
  { id: 2, ticketNo: "TKT-0041", subject: "Internet connectivity issue in Lab", raisedBy: "Mrs. Gupta", category: "IT", priority: "High", assignedTo: "IT Team", created: "01 Apr 2026", status: "In Progress" },
  { id: 3, ticketNo: "TKT-0040", subject: "Request for extra chairs in Hall", raisedBy: "Mr. Verma", category: "Furniture", priority: "Medium", assignedTo: "Admin", created: "30 Mar 2026", status: "Resolved" },
  { id: 4, ticketNo: "TKT-0039", subject: "Projector not working in Room 205", raisedBy: "Mrs. Kapoor", category: "IT", priority: "Medium", assignedTo: "IT Team", created: "28 Mar 2026", status: "Open" },
  { id: 5, ticketNo: "TKT-0038", subject: "Broken window in corridor", raisedBy: "Mr. Singh", category: "Maintenance", priority: "Low", assignedTo: "Facility Team", created: "25 Mar 2026", status: "Resolved" },
];

const columns = [
  { key: "ticketNo" as const, label: "Ticket #" },
  { key: "subject" as const, label: "Subject", sortable: true },
  { key: "raisedBy" as const, label: "Raised By" },
  { key: "category" as const, label: "Category" },
  { key: "priority" as const, label: "Priority", render: (v: string) => <StatusBadge status={v === "High" ? "overdue" : v === "Medium" ? "pending" : "active"} label={v} /> },
  { key: "assignedTo" as const, label: "Assigned To" },
  { key: "status" as const, label: "Status", render: (v: string) => <StatusBadge status={v === "Resolved" ? "approved" : v === "In Progress" ? "pending" : "draft"} label={v} /> },
];

export default function HelpdeskPage() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Helpdesk" subtitle="Manage support tickets and requests"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Helpdesk" }]}
        actions={<Button>+ Raise Ticket</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard title="Total Tickets" value="156" variant="blue" />
        <KPICard title="Open" value="12" variant="amber" />
        <KPICard title="In Progress" value="8" variant="default" />
        <KPICard title="Resolved" value="136" variant="green" />
      </div>
      <DataTable data={tickets} columns={columns} searchKey="subject" />
    </div>
  );
}
