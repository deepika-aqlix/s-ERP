import { PageHeader } from "@/components/erp/PageHeader";
import { DataTable } from "@/components/erp/DataTable";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { KPICard } from "@/components/erp/KPICard";
import { Button } from "@/components/ui/button";

const items = [
  { id: 1, name: "Whiteboard Markers", category: "Stationery", quantity: 250, minStock: 50, unit: "Pcs", lastPurchase: "15 Mar 2026", status: "In Stock" },
  { id: 2, name: "A4 Paper Ream", category: "Stationery", quantity: 15, minStock: 20, unit: "Reams", lastPurchase: "10 Mar 2026", status: "Low Stock" },
  { id: 3, name: "Lab Beakers", category: "Lab Equipment", quantity: 45, minStock: 10, unit: "Pcs", lastPurchase: "01 Feb 2026", status: "In Stock" },
  { id: 4, name: "Projector Lamps", category: "Electronics", quantity: 3, minStock: 5, unit: "Pcs", lastPurchase: "20 Jan 2026", status: "Low Stock" },
  { id: 5, name: "Cleaning Liquid", category: "Housekeeping", quantity: 20, minStock: 10, unit: "Ltrs", lastPurchase: "25 Mar 2026", status: "In Stock" },
  { id: 6, name: "First Aid Kit", category: "Medical", quantity: 0, minStock: 5, unit: "Kits", lastPurchase: "01 Dec 2025", status: "Out of Stock" },
];

const columns = [
  { key: "name" as const, label: "Item", sortable: true },
  { key: "category" as const, label: "Category" },
  { key: "quantity" as const, label: "Qty" },
  { key: "minStock" as const, label: "Min Stock" },
  { key: "unit" as const, label: "Unit" },
  { key: "lastPurchase" as const, label: "Last Purchase" },
  { key: "status" as const, label: "Status", render: (v: string) => <StatusBadge status={v === "In Stock" ? "active" : v === "Low Stock" ? "pending" : "cancelled"} label={v} /> },
];

export default function InventoryPage() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Inventory" subtitle="Track school supplies and equipment"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Inventory" }]}
        actions={<Button>+ Add Item</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard title="Total Items" value="486" variant="blue" />
        <KPICard title="In Stock" value="412" variant="green" />
        <KPICard title="Low Stock" value="38" variant="amber" />
        <KPICard title="Out of Stock" value="12" variant="red" />
      </div>
      <DataTable data={items} columns={columns} searchKey="name" />
    </div>
  );
}
