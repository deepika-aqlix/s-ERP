import { PageHeader } from "@/components/erp/PageHeader";
import { DataTable } from "@/components/erp/DataTable";
import { Button } from "@/components/ui/button";
import { FileUp } from "lucide-react";

const documents = [
  { id: 1, name: "School Registration Certificate", category: "Legal", uploadedBy: "Admin", uploadDate: "15 Jan 2026", size: "2.4 MB", type: "PDF" },
  { id: 2, name: "CBSE Affiliation Letter", category: "Legal", uploadedBy: "Admin", uploadDate: "15 Jan 2026", size: "1.8 MB", type: "PDF" },
  { id: 3, name: "Staff Policy Manual", category: "HR", uploadedBy: "HR Team", uploadDate: "10 Feb 2026", size: "5.2 MB", type: "PDF" },
  { id: 4, name: "Fee Structure 2026-27", category: "Finance", uploadedBy: "Accounts", uploadDate: "01 Mar 2026", size: "0.8 MB", type: "Excel" },
  { id: 5, name: "Annual Calendar", category: "Academic", uploadedBy: "Admin", uploadDate: "20 Mar 2026", size: "1.2 MB", type: "PDF" },
  { id: 6, name: "Safety Compliance Report", category: "Legal", uploadedBy: "Admin", uploadDate: "25 Mar 2026", size: "3.5 MB", type: "PDF" },
];

const columns = [
  { key: "name" as const, label: "Document Name", sortable: true },
  { key: "category" as const, label: "Category" },
  { key: "uploadedBy" as const, label: "Uploaded By" },
  { key: "uploadDate" as const, label: "Date" },
  { key: "size" as const, label: "Size" },
  { key: "type" as const, label: "Type" },
];

export default function DocumentsPage() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Documents" subtitle="Central document management system"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Documents" }]}
        actions={<Button><FileUp className="h-4 w-4 mr-2" />Upload Document</Button>}
      />
      <DataTable data={documents} columns={columns} searchKey="name" />
    </div>
  );
}
