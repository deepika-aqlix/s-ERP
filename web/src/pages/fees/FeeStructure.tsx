import { PageHeader } from "@/components/erp/PageHeader";
import { DataTable } from "@/components/erp/DataTable";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { KPICard } from "@/components/erp/KPICard";
import { Button } from "@/components/ui/button";

const feeStructures = [
  { id: 1, class: "Nursery - UKG", tuitionFee: "₹3,000", admissionFee: "₹15,000", examFee: "₹1,000", transportFee: "₹2,500", annual: "₹55,000", status: "Active" },
  { id: 2, class: "Class 1 - 5", tuitionFee: "₹3,500", admissionFee: "₹18,000", examFee: "₹1,200", transportFee: "₹2,500", annual: "₹65,000", status: "Active" },
  { id: 3, class: "Class 6 - 8", tuitionFee: "₹4,000", admissionFee: "₹20,000", examFee: "₹1,500", transportFee: "₹3,000", annual: "₹78,000", status: "Active" },
  { id: 4, class: "Class 9 - 10", tuitionFee: "₹4,500", admissionFee: "₹22,000", examFee: "₹2,000", transportFee: "₹3,000", annual: "₹90,000", status: "Active" },
  { id: 5, class: "Class 11 - 12 (Science)", tuitionFee: "₹5,500", admissionFee: "₹25,000", examFee: "₹2,500", transportFee: "₹3,500", annual: "₹1,10,000", status: "Active" },
  { id: 6, class: "Class 11 - 12 (Commerce)", tuitionFee: "₹5,000", admissionFee: "₹22,000", examFee: "₹2,000", transportFee: "₹3,500", annual: "₹98,000", status: "Active" },
];

const columns = [
  { key: "class" as const, label: "Class Group", sortable: true },
  { key: "tuitionFee" as const, label: "Tuition/mo" },
  { key: "admissionFee" as const, label: "Admission" },
  { key: "examFee" as const, label: "Exam Fee" },
  { key: "transportFee" as const, label: "Transport/mo" },
  { key: "annual" as const, label: "Annual Total" },
  { key: "status" as const, label: "Status", render: (v: string) => <StatusBadge status="active" label={v} /> },
];

export default function FeeStructure() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Fee Structure" subtitle="Define and manage fee structures per class"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Fees & Finance" }, { label: "Fee Structure" }]}
        actions={<Button>+ Add Structure</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <KPICard title="Fee Categories" value="8" variant="blue" />
        <KPICard title="Class Groups" value="6" variant="default" />
        <KPICard title="Academic Year" value="2026-27" variant="green" />
      </div>
      <DataTable data={feeStructures} columns={columns} searchKey="class" />
    </div>
  );
}
