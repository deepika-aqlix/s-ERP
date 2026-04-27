import { PageHeader } from "@/components/erp/PageHeader";
import { DataTable } from "@/components/erp/DataTable";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { KPICard } from "@/components/erp/KPICard";
import { Button } from "@/components/ui/button";

const rooms = [
  { id: 1, roomNo: "A-101", block: "Block A", type: "Double", capacity: 2, occupied: 2, student1: "Aarav Sharma", student2: "Karan Singh", status: "Full" },
  { id: 2, roomNo: "A-102", block: "Block A", type: "Triple", capacity: 3, occupied: 2, student1: "Rohan Gupta", student2: "Vivek Kumar", status: "Available" },
  { id: 3, roomNo: "B-201", block: "Block B", type: "Single", capacity: 1, occupied: 1, student1: "Priya Patel", student2: "—", status: "Full" },
  { id: 4, roomNo: "B-202", block: "Block B", type: "Double", capacity: 2, occupied: 0, student1: "—", student2: "—", status: "Vacant" },
  { id: 5, roomNo: "C-301", block: "Block C", type: "Double", capacity: 2, occupied: 1, student1: "Sneha Joshi", student2: "—", status: "Available" },
];

const columns = [
  { key: "roomNo" as const, label: "Room No", sortable: true },
  { key: "block" as const, label: "Block" },
  { key: "type" as const, label: "Type" },
  { key: "capacity" as const, label: "Capacity" },
  { key: "occupied" as const, label: "Occupied" },
  { key: "student1" as const, label: "Student 1" },
  { key: "status" as const, label: "Status", render: (v: string) => <StatusBadge status={v === "Available" ? "active" : v === "Full" ? "pending" : "inactive"} label={v} /> },
];

export default function Hostel() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Hostel" subtitle="Manage hostel rooms and allocations"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Hostel" }]}
        actions={<Button>+ Allocate Room</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard title="Total Rooms" value="120" variant="blue" />
        <KPICard title="Occupied" value="98" variant="green" />
        <KPICard title="Vacant" value="22" variant="amber" />
        <KPICard title="Boarders" value="185" variant="default" />
      </div>
      <DataTable data={rooms} columns={columns} searchKey="roomNo" />
    </div>
  );
}
