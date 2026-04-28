import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { PageHeader } from "@/components/erp/PageHeader";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { ActivityTimeline } from "@/components/erp/ActivityTimeline";
import { ConfirmDialog } from "@/components/erp/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useRole } from "@/contexts/RoleContext";
import { Edit, Trash2, Printer, Download, MapPin, Briefcase, Calendar, FileText, CreditCard, Image as ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { authHeaders } from "@/lib/auth";

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://127.0.0.1:4000";

type StaffDetailItem = {
  id: string;
  employeeCode: string;
  fullName: string;
  department: string;
  designation: string;
  status: "Active" | "Inactive";
  gender: string;
  dateOfBirth: string;
  phone: string;
  email: string;
  address: string;
  joinDate: string;
  qualification: string;
  experience: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  monthlySalary: number | null;
  epfNumber: string;
  panNumber: string;
  documents?: Array<{ name: string; type: string; size: number }>;
};

const timeline = [
  { title: "Salary credited — ₹65,000", description: "March 2025", time: "Apr 1, 2025", type: "success" as const },
  { title: "Leave approved — 2 days casual leave", time: "Mar 20, 2025", type: "info" as const },
  { title: "Attendance: 26/26 working days", time: "Mar 1, 2025", type: "success" as const },
  { title: "Performance review completed", description: "Rating: Excellent", time: "Jan 15, 2025", type: "info" as const },
  { title: "Joined as HOD, Mathematics", time: "Jun 15, 2018", type: "success" as const },
];

export default function StaffDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();
  const { permissions } = useRole();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [d, setD] = useState<StaffDetailItem | null>(null);
  const activeTab = searchParams.get("tab") || "info";

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    const loadStaff = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/staff/${encodeURIComponent(id)}`, {
          headers: { ...authHeaders() },
          credentials: "include",
        });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload?.message || "Failed to load staff");
        if (cancelled) return;

        setD(payload.item as StaffDetailItem);
      } catch (error) {
        if (!cancelled) {
          toast({
            variant: "destructive",
            title: "Could not open staff profile",
            description: error instanceof Error ? error.message : "Try again.",
          });
          setD(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadStaff();
    return () => {
      cancelled = true;
    };
  }, [id, navigate, toast]);

  const avatarText = useMemo(() => {
    if (!d?.fullName) return "ST";
    const parts = d.fullName.split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }, [d?.fullName]);

  const handleDelete = async () => {
    if (!d) return;
    setDeleting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/staff/${d.id}`, {
        method: "DELETE",
        headers: { ...authHeaders() },
        credentials: "include",
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload?.message || "Failed to delete staff");

      toast({ title: "Staff deleted", description: `${d.fullName} has been removed.` });
      navigate("/staff");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Delete failed",
        description: error instanceof Error ? error.message : "Could not delete staff.",
      });
      throw error;
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-[1400px]">
        <PageHeader
          title="Staff"
          subtitle="Loading profile..."
          breadcrumbs={[{ label: "Home", href: "/" }, { label: "Staff", href: "/staff" }]}
        />
        <div className="bg-card rounded-lg border shadow-sm p-8 text-sm text-muted-foreground">
          Loading staff details...
        </div>
      </div>
    );
  }

  if (!d) {
    return (
      <div className="space-y-6 max-w-[1400px]">
        <PageHeader
          title="Staff"
          subtitle="Profile unavailable"
          breadcrumbs={[{ label: "Home", href: "/" }, { label: "Staff", href: "/staff" }]}
        />
        <div className="bg-card rounded-lg border shadow-sm p-8 text-sm text-muted-foreground">
          Could not load this staff profile.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader
        title={d.fullName}
        subtitle={`${d.employeeCode} · ${d.department} · ${d.designation}`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Staff", href: "/staff" }, { label: d.fullName }]}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="gap-1.5"><Printer className="h-3.5 w-3.5" /> Print</Button>
            <Button variant="outline" size="sm" className="gap-1.5"><Download className="h-3.5 w-3.5" /> Export</Button>
            {permissions.canManageStaff && (
              <>
                <Button variant="outline" size="sm" className="gap-1.5" onClick={() => navigate(`/staff/${encodeURIComponent(d.id)}/edit`)}><Edit className="h-3.5 w-3.5" /> Edit</Button>
                <Button variant="outline" size="sm" className="gap-1.5 text-destructive hover:text-destructive" onClick={() => setDeleteOpen(true)}><Trash2 className="h-3.5 w-3.5" /> Delete</Button>
              </>
            )}
          </div>
        }
      />

      <div className="bg-card rounded-lg border shadow-sm p-6 animate-fade-in">
        <div className="flex items-start gap-5">
          <Avatar className="h-16 w-16"><AvatarFallback className="bg-primary/10 text-primary text-lg font-semibold">{avatarText}</AvatarFallback></Avatar>
          <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div><p className="text-xs text-muted-foreground">Full Name</p><p className="text-sm font-medium">{d.fullName}</p></div>
            <div><p className="text-xs text-muted-foreground">Department</p><p className="text-sm font-medium">{d.department}</p></div>
            <div><p className="text-xs text-muted-foreground">Designation</p><p className="text-sm font-medium">{d.designation}</p></div>
            <div><p className="text-xs text-muted-foreground">Status</p><StatusBadge status={d.status === "Active" ? "active" : "inactive"} label={d.status} /></div>
            <div><p className="text-xs text-muted-foreground">Join Date</p><p className="text-sm font-medium">{d.joinDate}</p></div>
            <div><p className="text-xs text-muted-foreground">Phone</p><p className="text-sm font-medium">{d.phone}</p></div>
            <div><p className="text-xs text-muted-foreground">Email</p><p className="text-sm font-medium">{d.email}</p></div>
            <div><p className="text-xs text-muted-foreground">Qualification</p><p className="text-sm font-medium">{d.qualification}</p></div>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(next) => setSearchParams({ tab: next })} className="animate-fade-in">
        <TabsList className="bg-secondary/50">
          <TabsTrigger value="info">Personal Info</TabsTrigger>
          <TabsTrigger value="salary">Salary & Bank</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="mt-4">
          <div className="bg-card rounded-lg border shadow-sm p-6">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2"><Briefcase className="h-4 w-4 text-accent" /> Personal & Professional</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-y-4 gap-x-8">
              {[["Date of Birth", d.dateOfBirth], ["Gender", d.gender], ["Experience", d.experience], ["Qualification", d.qualification], ["PAN", d.panNumber], ["EPF No.", d.epfNumber]].map(([l, v]) => (
                <div key={l}><p className="text-xs text-muted-foreground">{l}</p><p className="text-sm font-medium">{v}</p></div>
              ))}
            </div>
            <div className="mt-4"><p className="text-xs text-muted-foreground">Address</p><p className="text-sm font-medium flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-muted-foreground" /> {d.address}</p></div>
          </div>
        </TabsContent>

        <TabsContent value="salary" className="mt-4">
          <div className="bg-card rounded-lg border shadow-sm p-6">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2"><CreditCard className="h-4 w-4 text-accent" /> Salary & Bank Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-y-4 gap-x-8">
              <div><p className="text-xs text-muted-foreground">Monthly Salary</p><p className="text-sm font-semibold text-accent">{d.monthlySalary != null ? `₹${d.monthlySalary.toLocaleString()}` : "-"}</p></div>
              <div><p className="text-xs text-muted-foreground">Bank Name</p><p className="text-sm font-medium">{d.bankName}</p></div>
              <div><p className="text-xs text-muted-foreground">Account No.</p><p className="text-sm font-medium">{d.accountNumber}</p></div>
              <div><p className="text-xs text-muted-foreground">IFSC</p><p className="text-sm font-medium">{d.ifscCode}</p></div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="documents" className="mt-4">
          <div className="bg-card rounded-lg border shadow-sm p-6">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2"><FileText className="h-4 w-4 text-accent" /> Documents</h3>
            {Array.isArray(d.documents) && d.documents.length > 0 ? (
              d.documents.map((doc, idx) => {
                const isImage = doc.type?.startsWith("image/");
                return (
                  <div key={`${doc.name}-${idx}`} className="flex items-center justify-between p-3 rounded-lg border mb-2 hover:bg-secondary/30 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center">
                        {isImage ? <ImageIcon className="h-4 w-4 text-accent" /> : <FileText className="h-4 w-4 text-accent" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{doc.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {(doc.type || "file").toUpperCase()} · {doc.size ? `${Math.max(1, Math.round(doc.size / 1024))} KB` : "size n/a"}
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="gap-1.5" disabled title="Only uploaded file metadata is stored currently">
                      <Download className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-muted-foreground">No uploaded documents for this staff member.</p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="activity" className="mt-4">
          <div className="bg-card rounded-lg border shadow-sm p-6">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2"><Calendar className="h-4 w-4 text-accent" /> Activity Timeline</h3>
            <ActivityTimeline items={timeline} />
          </div>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Staff"
        description={`Are you sure you want to delete ${d.fullName}?`}
        confirmLabel={deleting ? "Deleting..." : "Delete"}
        onConfirm={handleDelete}
      />
    </div>
  );
}
