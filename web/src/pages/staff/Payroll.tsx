import { PageHeader } from "@/components/erp/PageHeader";
import { DataTable } from "@/components/erp/DataTable";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { KPICard } from "@/components/erp/KPICard";
import { Button } from "@/components/ui/button";

const payroll = [
  { id: 1, staff: "Rajesh Thakur", designation: "Senior Teacher", basic: "₹45,000", allowances: "₹12,000", deductions: "₹5,400", net: "₹51,600", status: "Paid" },
  { id: 2, staff: "Sunita Sharma", designation: "Teacher", basic: "₹38,000", allowances: "₹10,000", deductions: "₹4,560", net: "₹43,440", status: "Paid" },
  { id: 3, staff: "Amit Verma", designation: "Lab Assistant", basic: "₹25,000", allowances: "₹6,000", deductions: "₹3,000", net: "₹28,000", status: "Processing" },
  { id: 4, staff: "Priya Kapoor", designation: "Teacher", basic: "₹40,000", allowances: "₹11,000", deductions: "₹4,800", net: "₹46,200", status: "Pending" },
  { id: 5, staff: "Deepak Singh", designation: "PT Teacher", basic: "₹30,000", allowances: "₹8,000", deductions: "₹3,600", net: "₹34,400", status: "Paid" },
  { id: 6, staff: "Meena Gupta", designation: "Teacher", basic: "₹42,000", allowances: "₹11,500", deductions: "₹5,040", net: "₹48,460", status: "Paid" },
];

const columns = [
  { key: "staff" as const, label: "Staff Name", sortable: true },
  { key: "designation" as const, label: "Designation" },
  { key: "basic" as const, label: "Basic" },
  { key: "allowances" as const, label: "Allowances" },
  { key: "deductions" as const, label: "Deductions" },
  { key: "net" as const, label: "Net Salary" },
  { key: "status" as const, label: "Status", render: (v: string) => <StatusBadge status={v === "Paid" ? "paid" : v === "Processing" ? "pending" : "draft"} label={v} /> },
];

export default function Payroll() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Payroll" subtitle="Monthly salary processing and management"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Staff" }, { label: "Payroll" }]}
        actions={<Button>Process Payroll</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard title="Total Payroll" value="₹8,42,000" variant="blue" />
        <KPICard title="Paid" value="32" variant="green" />
        <KPICard title="Pending" value="8" variant="amber" />
        <KPICard title="Processing" value="5" variant="default" />
      </div>
      <DataTable data={payroll} columns={columns} searchKey="staff" />
    </div>
  );
}
