import { PageHeader } from "@/components/erp/PageHeader";
import { DataTable } from "@/components/erp/DataTable";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { Button } from "@/components/ui/button";

const students = [
  { id: 1, student: "Aarav Sharma", class: "10-A", route: "Route 1 - Dwarka", stop: "Sector 12", vehicle: "DL-01-AB-1234", fee: "₹3,000/mo", status: "Active" },
  { id: 2, student: "Priya Patel", class: "9-B", route: "Route 2 - Janakpuri", stop: "C-Block", vehicle: "DL-01-CD-5678", fee: "₹2,500/mo", status: "Active" },
  { id: 3, student: "Rohan Gupta", class: "8-A", route: "Route 3 - Rohini", stop: "Sector 7", vehicle: "DL-01-EF-9012", fee: "₹3,500/mo", status: "Active" },
  { id: 4, student: "Sneha Joshi", class: "7-A", route: "Route 1 - Dwarka", stop: "Sector 21", vehicle: "DL-01-AB-1234", fee: "₹3,000/mo", status: "Active" },
  { id: 5, student: "Karan Singh", class: "6-B", route: "Route 5 - Pitampura", stop: "Main Market", vehicle: "DL-01-GH-3456", fee: "₹2,000/mo", status: "Pending" },
];

const columns = [
  { key: "student" as const, label: "Student", sortable: true },
  { key: "class" as const, label: "Class" },
  { key: "route" as const, label: "Route" },
  { key: "stop" as const, label: "Stop" },
  { key: "vehicle" as const, label: "Vehicle" },
  { key: "fee" as const, label: "Fee" },
  { key: "status" as const, label: "Status", render: (v: string) => <StatusBadge status={v === "Active" ? "active" : "pending"} label={v} /> },
];

export default function TransportStudents() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Transport Students" subtitle="Manage students enrolled in transport"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Transport" }, { label: "Students" }]}
        actions={<Button>+ Enroll Student</Button>}
      />
      <DataTable data={students} columns={columns} searchKey="student" />
    </div>
  );
}
