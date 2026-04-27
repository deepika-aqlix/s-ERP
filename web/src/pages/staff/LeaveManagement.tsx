import { PageHeader } from "@/components/erp/PageHeader";
import { DataTable } from "@/components/erp/DataTable";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { KPICard } from "@/components/erp/KPICard";
import { Button } from "@/components/ui/button";

const leaves = [
  { id: 1, staff: "Rajesh Thakur", type: "Casual Leave", from: "01 Apr 2026", to: "02 Apr 2026", days: 2, reason: "Personal work", status: "Approved" },
  { id: 2, staff: "Sunita Sharma", type: "Sick Leave", from: "28 Mar 2026", to: "30 Mar 2026", days: 3, reason: "Medical", status: "Approved" },
  { id: 3, staff: "Amit Verma", type: "Casual Leave", from: "05 Apr 2026", to: "05 Apr 2026", days: 1, reason: "Family function", status: "Pending" },
  { id: 4, staff: "Priya Kapoor", type: "Earned Leave", from: "10 Apr 2026", to: "15 Apr 2026", days: 6, reason: "Vacation", status: "Pending" },
  { id: 5, staff: "Kavita Jain", type: "Maternity Leave", from: "01 Mar 2026", to: "01 Jun 2026", days: 90, reason: "Maternity", status: "Approved" },
  { id: 6, staff: "Deepak Singh", type: "Sick Leave", from: "20 Mar 2026", to: "20 Mar 2026", days: 1, reason: "Fever", status: "Rejected" },
];

const columns = [
  { key: "staff" as const, label: "Staff", sortable: true },
  { key: "type" as const, label: "Leave Type" },
  { key: "from" as const, label: "From" },
  { key: "to" as const, label: "To" },
  { key: "days" as const, label: "Days" },
  { key: "reason" as const, label: "Reason" },
  { key: "status" as const, label: "Status", render: (v: string) => <StatusBadge status={v === "Approved" ? "approved" : v === "Pending" ? "pending" : "cancelled"} label={v} /> },
];

export default function LeaveManagement() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Leave Management" subtitle="Track and approve staff leave requests"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Staff" }, { label: "Leaves" }]}
        actions={<Button>+ Apply Leave</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard title="Total Requests" value="42" variant="blue" />
        <KPICard title="Approved" value="28" variant="green" />
        <KPICard title="Pending" value="8" variant="amber" />
        <KPICard title="Rejected" value="6" variant="red" />
      </div>
      <DataTable data={leaves} columns={columns} searchKey="staff" />
    </div>
  );
}
