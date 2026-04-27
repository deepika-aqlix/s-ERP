import { PageHeader } from "@/components/erp/PageHeader";
import { DataTable } from "@/components/erp/DataTable";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { KPICard } from "@/components/erp/KPICard";
import { Button } from "@/components/ui/button";

const visitors = [
  { id: 1, name: "Mr. R. Sharma", purpose: "Parent Meeting", toMeet: "Mrs. Gupta", checkIn: "09:30 AM", checkOut: "10:15 AM", idType: "Aadhar", status: "Checked Out" },
  { id: 2, name: "Delivery - Amazon", purpose: "Package Delivery", toMeet: "Admin Office", checkIn: "10:00 AM", checkOut: "10:05 AM", idType: "DL", status: "Checked Out" },
  { id: 3, name: "Mrs. K. Patel", purpose: "Admission Enquiry", toMeet: "Front Office", checkIn: "11:00 AM", checkOut: "—", idType: "Aadhar", status: "In Premises" },
  { id: 4, name: "Mr. V. Singh", purpose: "Vendor Meeting", toMeet: "Principal", checkIn: "11:30 AM", checkOut: "—", idType: "PAN", status: "In Premises" },
  { id: 5, name: "Inspector Rao", purpose: "Inspection", toMeet: "Director", checkIn: "02:00 PM", checkOut: "", idType: "Govt ID", status: "Expected" },
];

const columns = [
  { key: "name" as const, label: "Visitor", sortable: true },
  { key: "purpose" as const, label: "Purpose" },
  { key: "toMeet" as const, label: "To Meet" },
  { key: "checkIn" as const, label: "Check In" },
  { key: "checkOut" as const, label: "Check Out", render: (v: string) => v || "—" },
  { key: "status" as const, label: "Status", render: (v: string) => <StatusBadge status={v === "Checked Out" ? "active" : v === "In Premises" ? "pending" : "draft"} label={v} /> },
];

export default function VisitorsPage() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Visitor Management" subtitle="Track visitor check-in and check-out"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Visitors" }]}
        actions={<Button>+ Check In Visitor</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard title="Today's Visitors" value="12" variant="blue" />
        <KPICard title="In Premises" value="3" variant="amber" />
        <KPICard title="Checked Out" value="8" variant="green" />
        <KPICard title="Expected" value="2" variant="default" />
      </div>
      <DataTable data={visitors} columns={columns} searchKey="name" />
    </div>
  );
}
