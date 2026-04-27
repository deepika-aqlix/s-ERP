import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/erp/PageHeader";
import { DataTable } from "@/components/erp/DataTable";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { KPICard } from "@/components/erp/KPICard";
import { ConfirmDialog } from "@/components/erp/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Eye, Edit, Trash2, MoreHorizontal, Bus, MapPin, Users } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useRole } from "@/contexts/RoleContext";
import { useToast } from "@/hooks/use-toast";

const routes = [
  { id: "RT001", name: "Route 1 - North", stops: 8, students: 32, driver: "Ram Singh", vehicle: "KA-01-1234", status: "active" },
  { id: "RT002", name: "Route 2 - South", stops: 6, students: 28, driver: "Suresh Kumar", vehicle: "KA-01-5678", status: "active" },
  { id: "RT003", name: "Route 3 - East", stops: 10, students: 35, driver: "Mahesh Yadav", vehicle: "KA-01-9012", status: "active" },
  { id: "RT004", name: "Route 4 - West", stops: 7, students: 25, driver: "Dinesh Sharma", vehicle: "KA-01-3456", status: "active" },
  { id: "RT005", name: "Route 5 - Central", stops: 5, students: 20, driver: "Kailash Nath", vehicle: "KA-01-7890", status: "inactive" },
];

export default function TransportRoutes() {
  const { permissions } = useRole();
  const { toast } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingName, setDeletingName] = useState("");

  const columns = [
    {
      key: "name", header: "Route",
      render: (row: typeof routes[0]) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center"><Bus className="h-4 w-4 text-accent" /></div>
          <div><p className="text-sm font-medium">{row.name}</p><p className="text-xs text-muted-foreground">{row.id}</p></div>
        </div>
      ),
    },
    { key: "stops", header: "Stops" },
    { key: "students", header: "Students" },
    { key: "driver", header: "Driver" },
    { key: "vehicle", header: "Vehicle" },
    { key: "status", header: "Status", render: (row: typeof routes[0]) => <StatusBadge status={row.status as any} /> },
    {
      key: "actions", header: "",
      render: (row: typeof routes[0]) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="ghost" size="sm" className="h-7 w-7 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem className="gap-2 cursor-pointer"><Eye className="h-3.5 w-3.5" />View</DropdownMenuItem>
            {permissions.canEdit && <DropdownMenuItem className="gap-2 cursor-pointer"><Edit className="h-3.5 w-3.5" />Edit</DropdownMenuItem>}
            {permissions.canDelete && (<><DropdownMenuSeparator /><DropdownMenuItem className="gap-2 cursor-pointer text-destructive" onClick={() => { setDeletingName(row.name); setDeleteOpen(true); }}><Trash2 className="h-3.5 w-3.5" />Delete</DropdownMenuItem></>)}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader
        title="Transport Routes"
        subtitle="Manage bus routes, stops, and student assignments"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Transport" }, { label: "Routes" }]}
        actions={permissions.canManageTransport ? <Button className="bg-accent text-accent-foreground hover:bg-orange-dark gap-1.5" onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4" /> Add Route</Button> : undefined}
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KPICard title="Total Routes" value="14" icon={MapPin} variant="info" />
        <KPICard title="Students on Transport" value="328" icon={Users} />
        <KPICard title="Active Vehicles" value="12" icon={Bus} variant="success" />
      </div>
      <DataTable columns={columns} data={routes} searchPlaceholder="Search routes..." />

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Add Route</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label className="text-xs">Route Name *</Label><Input placeholder="e.g., Route 6 - Northwest" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label className="text-xs">Vehicle *</Label>
                <Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="v1">KA-01-1234</SelectItem><SelectItem value="v2">KA-01-5678</SelectItem></SelectContent></Select>
              </div>
              <div className="space-y-2"><Label className="text-xs">Driver *</Label>
                <Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="d1">Ram Singh</SelectItem><SelectItem value="d2">Suresh Kumar</SelectItem></SelectContent></Select>
              </div>
            </div>
            <div className="space-y-2"><Label className="text-xs">Number of Stops</Label><Input type="number" placeholder="Number of stops" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button className="bg-accent text-accent-foreground hover:bg-orange-dark" onClick={() => { setCreateOpen(false); toast({ title: "Route Created" }); }}>Add Route</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog open={deleteOpen} onOpenChange={setDeleteOpen} title="Delete Route" description={`Delete ${deletingName}? Assigned students will be unlinked.`} confirmLabel="Delete" onConfirm={() => toast({ title: "Route Deleted" })} />
    </div>
  );
}
