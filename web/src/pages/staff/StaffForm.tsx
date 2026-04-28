import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "@/components/erp/PageHeader";
import { FileUpload, type UploadedFile } from "@/components/erp/FileUpload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { authHeaders } from "@/lib/auth";

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://127.0.0.1:4000";

type MasterRow = { id: string; name: string; isActive: boolean };

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  departmentId: string;
  designationId: string;
  roleId: string;
  joinDate: string;
  qualification: string;
  experience: string;
  address: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  monthlySalary: string;
  panNumber: string;
  epfNumber: string;
};

const emptyForm = (): FormState => ({
  fullName: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  gender: "",
  departmentId: "",
  designationId: "",
  roleId: "",
  joinDate: "",
  qualification: "",
  experience: "",
  address: "",
  bankName: "",
  accountNumber: "",
  ifscCode: "",
  monthlySalary: "",
  panNumber: "",
  epfNumber: "",
});

export default function StaffForm({ mode = "create" }: { mode?: "create" | "edit" }) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const isEdit = mode === "edit";

  const [loading, setLoading] = useState(isEdit);
  const [mastersLoading, setMastersLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [employeeCode, setEmployeeCode] = useState("");
  const [departments, setDepartments] = useState<MasterRow[]>([]);
  const [designations, setDesignations] = useState<MasterRow[]>([]);
  const [roles, setRoles] = useState<MasterRow[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [documents, setDocuments] = useState<UploadedFile[]>([]);

  useEffect(() => {
    let cancelled = false;
    const loadMasters = async () => {
      setMastersLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/masters`, {
          headers: { ...authHeaders() },
          credentials: "include",
        });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload?.message || "Failed to load master data");

        type MastersPayload = {
          masters: Record<string, MasterRow[]>;
        };
        const { masters } = payload as MastersPayload;
        const dept = (masters?.Departments ?? []).filter((m) => m.isActive).sort((a, b) => a.name.localeCompare(b.name));
        const des = (masters?.Designations ?? []).filter((m) => m.isActive).sort((a, b) => a.name.localeCompare(b.name));
        const rls = (masters?.Roles ?? []).filter((m) => m.isActive).sort((a, b) => a.name.localeCompare(b.name));
        if (!cancelled) {
          setDepartments(dept);
          setDesignations(des);
          setRoles(rls);
        }
      } catch (e) {
        if (!cancelled) {
          toast({
            variant: "destructive",
            title: "Could not load departments",
            description: e instanceof Error ? e.message : "Try again.",
          });
        }
      } finally {
        if (!cancelled) setMastersLoading(false);
      }
    };

    loadMasters();
    return () => {
      cancelled = true;
    };
  }, [toast]);

  useEffect(() => {
    if (!isEdit || !id) return;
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

        const row = payload.item as {
          employeeCode: string;
          fullName: string;
          email: string;
          phone: string;
          dateOfBirth: string;
          gender: string;
          departmentId: string;
          designationId: string;
          roleId?: string;
          department: string;
          designation: string;
          role?: string;
          joinDate: string;
          qualification: string;
          experience: string;
          address: string;
          bankName: string;
          accountNumber: string;
          ifscCode: string;
          monthlySalary: number | null;
          panNumber: string;
          epfNumber: string;
          documents?: UploadedFile[];
        };

        if (cancelled) return;
        setEmployeeCode(row.employeeCode);

        setDepartments((prev) => {
          if (!row.departmentId || prev.some((d) => d.id === row.departmentId)) return prev;
          return [
            ...prev,
            { id: row.departmentId, name: row.department || "Department", isActive: false },
          ].sort((a, b) => a.name.localeCompare(b.name));
        });
        setDesignations((prev) => {
          if (!row.designationId || prev.some((d) => d.id === row.designationId)) return prev;
          return [
            ...prev,
            { id: row.designationId, name: row.designation || "Designation", isActive: false },
          ].sort((a, b) => a.name.localeCompare(b.name));
        });
        setRoles((prev) => {
          if (!row.roleId || prev.some((d) => d.id === row.roleId)) return prev;
          return [
            ...prev,
            { id: row.roleId, name: row.role || "Role", isActive: false },
          ].sort((a, b) => a.name.localeCompare(b.name));
        });

        setForm({
          fullName: row.fullName,
          email: row.email,
          phone: row.phone,
          dateOfBirth: row.dateOfBirth || "",
          gender: row.gender || "",
          departmentId: row.departmentId,
          designationId: row.designationId,
          roleId: row.roleId || "",
          joinDate: row.joinDate || "",
          qualification: row.qualification ?? "",
          experience: row.experience ?? "",
          address: row.address ?? "",
          bankName: row.bankName ?? "",
          accountNumber: row.accountNumber ?? "",
          ifscCode: row.ifscCode ?? "",
          monthlySalary: row.monthlySalary != null ? String(row.monthlySalary) : "",
          panNumber: row.panNumber ?? "",
          epfNumber: row.epfNumber ?? "",
        });
        setDocuments(Array.isArray(row.documents) ? row.documents : []);
      } catch (e) {
        if (!cancelled) {
          toast({
            variant: "destructive",
            title: "Load failed",
            description: e instanceof Error ? e.message : "Could not load staff.",
          });
          setForm(emptyForm());
          setDocuments([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadStaff();
    return () => {
      cancelled = true;
    };
  }, [isEdit, id, navigate, toast]);

  const buildPayload = () => {
    const salaryRaw = form.monthlySalary.trim();
    const monthlySalary =
      salaryRaw === "" || Number.isNaN(Number(salaryRaw)) ? null : Number(salaryRaw);

    return {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      dateOfBirth: form.dateOfBirth || "",
      gender: (form.gender || "") as "male" | "female" | "other" | "",
      departmentId: form.departmentId,
      designationId: form.designationId,
      roleId: form.roleId || null,
      joinDate: form.joinDate || "",
      qualification: form.qualification.trim(),
      experience: form.experience.trim(),
      address: form.address.trim(),
      bankName: form.bankName.trim(),
      accountNumber: form.accountNumber.trim(),
      ifscCode: form.ifscCode.trim(),
      monthlySalary,
      panNumber: form.panNumber.trim(),
      epfNumber: form.epfNumber.trim(),
      documents: documents.map((f) => ({
        name: f.name,
        type: f.type || "",
        size: Number(f.size || 0),
      })),
    };
  };

  const handleSave = async () => {
    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim()) {
      toast({ variant: "destructive", title: "Required fields", description: "Name, email and phone are required." });
      return;
    }
    if (!form.departmentId || !form.designationId) {
      toast({
        variant: "destructive",
        title: "Department & designation",
        description: "Select both department and designation from the lists.",
      });
      return;
    }

    setSaving(true);
    try {
      const payload = buildPayload();
      const url = isEdit ? `${API_BASE_URL}/staff/${encodeURIComponent(id ?? "")}` : `${API_BASE_URL}/staff`;
      const method = isEdit ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data?.message || "Save failed");

      toast({
        title: isEdit ? "Staff updated" : "Staff added",
        description: `${data.item?.fullName ?? form.fullName} saved successfully.`,
      });
      navigate("/staff");
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Save failed",
        description: e instanceof Error ? e.message : "Could not save staff.",
      });
    } finally {
      setSaving(false);
    }
  };

  const pageLoading = mastersLoading || (isEdit && loading);

  return (
    <div className="space-y-6 max-w-[1000px]">
      <PageHeader
        title={isEdit ? "Edit Staff" : "Add Staff"}
        subtitle={isEdit ? "Update staff information" : "Enroll a new staff member"}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Staff", href: "/staff" }, { label: isEdit ? "Edit" : "Add Staff" }]}
      />

      {pageLoading ? (
        <div className="bg-card rounded-lg border shadow-sm p-8 text-sm text-muted-foreground animate-fade-in">
          Loading…
        </div>
      ) : (
        <>
          <div className="bg-card rounded-lg border shadow-sm p-6 animate-fade-in space-y-5">
            <h3 className="text-sm font-semibold">Personal Information</h3>
            {isEdit && employeeCode ? (
              <p className="text-xs text-muted-foreground">
                Employee code: <span className="font-medium text-foreground">{employeeCode}</span>
              </p>
            ) : null}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs">Full Name *</Label>
                <Input
                  value={form.fullName}
                  onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                  placeholder="Full name"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Email *</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="Email"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Phone *</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="Phone"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Date of Birth</Label>
                <Input
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(e) => setForm((p) => ({ ...p, dateOfBirth: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Gender</Label>
                <Select
                  value={form.gender || undefined}
                  onValueChange={(v) => setForm((p) => ({ ...p, gender: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Department *</Label>
                <Select
                  value={form.departmentId || undefined}
                  onValueChange={(v) => setForm((p) => ({ ...p, departmentId: v }))}
                  disabled={!departments.length}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={departments.length ? "Select department" : "No departments in masters"} />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Designation *</Label>
                <Select
                  value={form.designationId || undefined}
                  onValueChange={(v) => setForm((p) => ({ ...p, designationId: v }))}
                  disabled={!designations.length}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={designations.length ? "Select designation" : "No designations in masters"} />
                  </SelectTrigger>
                  <SelectContent>
                    {designations.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Role</Label>
                <Select
                  value={form.roleId || "__none__"}
                  onValueChange={(v) => setForm((p) => ({ ...p, roleId: v === "__none__" ? "" : v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={roles.length ? "Select role (optional)" : "No roles in masters"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">None</SelectItem>
                    {roles.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Join Date</Label>
                <Input
                  type="date"
                  value={form.joinDate}
                  onChange={(e) => setForm((p) => ({ ...p, joinDate: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Qualification</Label>
                <Input
                  value={form.qualification}
                  onChange={(e) => setForm((p) => ({ ...p, qualification: e.target.value }))}
                  placeholder="Qualification"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Experience</Label>
                <Input
                  value={form.experience}
                  onChange={(e) => setForm((p) => ({ ...p, experience: e.target.value }))}
                  placeholder="Years of experience"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Address</Label>
              <Textarea
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                placeholder="Full address"
              />
            </div>
          </div>

          <div className="bg-card rounded-lg border shadow-sm p-6 animate-fade-in space-y-5">
            <h3 className="text-sm font-semibold">Bank & Salary Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs">Bank Name</Label>
                <Input value={form.bankName} onChange={(e) => setForm((p) => ({ ...p, bankName: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Account Number</Label>
                <Input
                  value={form.accountNumber}
                  onChange={(e) => setForm((p) => ({ ...p, accountNumber: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">IFSC Code</Label>
                <Input value={form.ifscCode} onChange={(e) => setForm((p) => ({ ...p, ifscCode: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Monthly Salary</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.monthlySalary}
                  onChange={(e) => setForm((p) => ({ ...p, monthlySalary: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">PAN Number</Label>
                <Input value={form.panNumber} onChange={(e) => setForm((p) => ({ ...p, panNumber: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">EPF Number</Label>
                <Input value={form.epfNumber} onChange={(e) => setForm((p) => ({ ...p, epfNumber: e.target.value }))} />
              </div>
            </div>
          </div>

          <div className="bg-card rounded-lg border shadow-sm p-6 animate-fade-in">
            <FileUpload
              label="Upload Documents (Resume, ID Proof, Certificates)"
              files={documents}
              onFilesChange={setDocuments}
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => navigate("/staff")}>
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              disabled={saving || mastersLoading}
              className="bg-accent text-accent-foreground hover:bg-orange-dark gap-1.5"
            >
              <Save className="h-4 w-4" /> {saving ? "Saving…" : isEdit ? "Update" : "Save"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
