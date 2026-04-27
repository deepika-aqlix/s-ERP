import { PageHeader } from "@/components/erp/PageHeader";
import { DataTable } from "@/components/erp/DataTable";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { KPICard } from "@/components/erp/KPICard";
import { Button } from "@/components/ui/button";

const expenses = [
  { id: 1, date: "01 Apr 2026", category: "Salary", description: "March staff salary", amount: "₹8,42,000", paidTo: "Staff Account", mode: "Bank Transfer", status: "Approved" },
  { id: 2, date: "28 Mar 2026", category: "Maintenance", description: "Building repair work", amount: "₹45,000", paidTo: "ABC Contractors", mode: "Cheque", status: "Approved" },
  { id: 3, date: "25 Mar 2026", category: "Supplies", description: "Lab equipment purchase", amount: "₹1,25,000", paidTo: "Lab Supplies Co.", mode: "Bank Transfer", status: "Pending" },
  { id: 4, date: "20 Mar 2026", category: "Utilities", description: "Electricity bill - March", amount: "₹78,000", paidTo: "BSES", mode: "Online", status: "Approved" },
  { id: 5, date: "18 Mar 2026", category: "Transport", description: "Diesel for buses", amount: "₹65,000", paidTo: "HP Petrol Pump", mode: "Cash", status: "Approved" },
  { id: 6, date: "15 Mar 2026", category: "Events", description: "Annual Day decorations", amount: "₹35,000", paidTo: "Event Decor Ltd", mode: "UPI", status: "Pending" },
];

const columns = [
  { key: "date" as const, label: "Date" },
  { key: "category" as const, label: "Category" },
  { key: "description" as const, label: "Description", sortable: true },
  { key: "amount" as const, label: "Amount" },
  { key: "paidTo" as const, label: "Paid To" },
  { key: "mode" as const, label: "Mode" },
  { key: "status" as const, label: "Status", render: (v: string) => <StatusBadge status={v === "Approved" ? "approved" : "pending"} label={v} /> },
];

export default function ExpenseManagement() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Expense Management" subtitle="Track and manage school expenses"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Fees & Finance" }, { label: "Expenses" }]}
        actions={<Button>+ Add Expense</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard title="Total Expenses" value="₹11.90 L" variant="red" />
        <KPICard title="This Month" value="₹8.87 L" variant="amber" />
        <KPICard title="Pending Approval" value="₹1.60 L" variant="default" />
        <KPICard title="Categories" value="12" variant="blue" />
      </div>
      <DataTable data={expenses} columns={columns} searchKey="description" />
    </div>
  );
}
