import { PageHeader } from "@/components/erp/PageHeader";
import { DataTable } from "@/components/erp/DataTable";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { KPICard } from "@/components/erp/KPICard";
import { Button } from "@/components/ui/button";

const books = [
  { id: 1, title: "Mathematics for Class 10", author: "R.D. Sharma", isbn: "978-81-7658-123", category: "Textbook", copies: 25, available: 18, status: "Available" },
  { id: 2, title: "English Grammar", author: "Wren & Martin", isbn: "978-81-2190-456", category: "Reference", copies: 15, available: 3, status: "Low Stock" },
  { id: 3, title: "Harry Potter", author: "J.K. Rowling", isbn: "978-0-7475-789", category: "Fiction", copies: 8, available: 0, status: "All Issued" },
  { id: 4, title: "Science Lab Manual", author: "NCERT", isbn: "978-81-7450-321", category: "Textbook", copies: 30, available: 22, status: "Available" },
  { id: 5, title: "India After Independence", author: "Bipan Chandra", isbn: "978-0-1430-654", category: "History", copies: 10, available: 7, status: "Available" },
  { id: 6, title: "Computer Fundamentals", author: "P.K. Sinha", isbn: "978-81-7656-987", category: "Reference", copies: 12, available: 5, status: "Available" },
];

const columns = [
  { key: "title" as const, label: "Title", sortable: true },
  { key: "author" as const, label: "Author" },
  { key: "isbn" as const, label: "ISBN" },
  { key: "category" as const, label: "Category" },
  { key: "copies" as const, label: "Copies" },
  { key: "available" as const, label: "Available" },
  { key: "status" as const, label: "Status", render: (v: string) => <StatusBadge status={v === "Available" ? "active" : v === "Low Stock" ? "pending" : "cancelled"} label={v} /> },
];

export default function LibraryPage() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Library" subtitle="Manage books, issues, and returns"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Library" }]}
        actions={<Button>+ Add Book</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard title="Total Books" value="4,520" variant="blue" />
        <KPICard title="Issued" value="342" variant="amber" />
        <KPICard title="Overdue" value="18" variant="red" />
        <KPICard title="New Arrivals" value="24" variant="green" />
      </div>
      <DataTable data={books} columns={columns} searchKey="title" />
    </div>
  );
}
