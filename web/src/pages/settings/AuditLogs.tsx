import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/erp/PageHeader";
import { DataTable } from "@/components/erp/DataTable";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { authHeaders } from "@/lib/auth";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://127.0.0.1:4000";

type AuditLogItem = {
  id: string;
  timestamp: string;
  timestampRaw: string;
  user: string;
  action: "Created" | "Updated" | "Deleted" | "Viewed" | "Login" | "Logout";
  module: string;
  description: string;
  ip: string;
};

const columns = [
  { key: "timestamp" as const, label: "Timestamp", sortable: true },
  { key: "user" as const, label: "User" },
  { key: "action" as const, label: "Action", render: (v: string) => <StatusBadge status={v === "Created" ? "active" : v === "Updated" ? "pending" : "cancelled"} label={v} /> },
  { key: "module" as const, label: "Module" },
  { key: "description" as const, label: "Description" },
  { key: "ip" as const, label: "IP Address" },
];

export default function AuditLogs() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/audit-logs`, {
        headers: { ...authHeaders() },
        credentials: "include",
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.message || "Failed to load audit logs");
      setLogs(payload.logs || []);
    } catch {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const exportCsv = () => {
    const header = ["Timestamp", "User", "Action", "Module", "Description", "IP Address"];
    const rows = logs.map((log) => [
      log.timestamp,
      log.user,
      log.action,
      log.module,
      log.description,
      log.ip,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "audit-logs.csv");
    link.click();
    URL.revokeObjectURL(url);
  };

  const tableData = useMemo(() => logs, [logs]);

  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Audit Logs" subtitle="Track all system activity and changes"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Settings" }, { label: "Audit Logs" }]}
        actions={<Button variant="outline" onClick={exportCsv} disabled={logs.length === 0}><Download className="h-4 w-4 mr-2" />Export Logs</Button>}
      />
      {loading ? (
        <div className="bg-card rounded-lg border shadow-sm p-6 text-sm text-muted-foreground">
          Loading audit logs...
        </div>
      ) : (
        <DataTable data={tableData} columns={columns} searchKey="description" />
      )}
    </div>
  );
}
