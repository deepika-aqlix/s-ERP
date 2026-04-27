import { PageHeader } from "@/components/erp/PageHeader";
import { DataTable } from "@/components/erp/DataTable";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { KPICard } from "@/components/erp/KPICard";
import { Button } from "@/components/ui/button";

const vehicles = [
  { id: 1, number: "DL-01-AB-1234", type: "Bus", capacity: 45, driver: "Ramesh Kumar", route: "Route 1 - Dwarka", insurance: "Valid", status: "Active" },
  { id: 2, number: "DL-01-CD-5678", type: "Bus", capacity: 45, driver: "Suresh Singh", route: "Route 2 - Janakpuri", insurance: "Valid", status: "Active" },
  { id: 3, number: "DL-01-EF-9012", type: "Mini Bus", capacity: 25, driver: "Mahesh Yadav", route: "Route 3 - Rohini", insurance: "Expiring", status: "Active" },
  { id: 4, number: "DL-01-GH-3456", type: "Van", capacity: 12, driver: "Dinesh Sharma", route: "Route 5 - Pitampura", insurance: "Valid", status: "Active" },
  { id: 5, number: "DL-01-IJ-7890", type: "Bus", capacity: 45, driver: "—", route: "—", insurance: "Expired", status: "Inactive" },
];

const columns = [
  { key: "number" as const, label: "Vehicle No", sortable: true },
  { key: "type" as const, label: "Type" },
  { key: "capacity" as const, label: "Capacity" },
  { key: "driver" as const, label: "Driver" },
  { key: "route" as const, label: "Assigned Route" },
  { key: "insurance" as const, label: "Insurance", render: (v: string) => <StatusBadge status={v === "Valid" ? "active" : v === "Expiring" ? "pending" : "cancelled"} label={v} /> },
  { key: "status" as const, label: "Status", render: (v: string) => <StatusBadge status={v === "Active" ? "active" : "inactive"} label={v} /> },
];

export default function Vehicles() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Vehicles" subtitle="Manage school transport fleet"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Transport" }, { label: "Vehicles" }]}
        actions={<Button>+ Add Vehicle</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard title="Total Vehicles" value="12" variant="blue" />
        <KPICard title="Active" value="10" variant="green" />
        <KPICard title="Under Maintenance" value="1" variant="amber" />
        <KPICard title="Insurance Expiring" value="2" variant="red" />
      </div>
      <DataTable data={vehicles} columns={columns} searchKey="number" />
    </div>
  );
}
