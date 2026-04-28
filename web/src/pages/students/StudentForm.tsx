import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "@/components/erp/PageHeader";
import { FileUpload } from "@/components/erp/FileUpload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Save, ArrowRight, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { authHeaders } from "@/lib/auth";

const steps = ["Personal Info", "Guardian Details", "Academic Info", "Documents"];
const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://127.0.0.1:4000";

type ClassSectionItem = {
  id: string;
  class: string;
  sections: string; // comma-separated, e.g. "A,B,C"
};

export default function StudentForm({ mode = "create" }: { mode?: "create" | "edit" }) {
  const navigate = useNavigate();
  const params = useParams();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const isEdit = mode === "edit";
  const studentId = params.id || "";
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [loadedName, setLoadedName] = useState<string>("");
  const [classSections, setClassSections] = useState<ClassSectionItem[]>([]);

  const [form, setForm] = useState({
    firstName: "", lastName: "",
    dob: "", gender: "",
    bloodGroup: "", religion: "",
    category: "", aadhar: "",
    phone: "", email: "",
    address: "",
    fatherName: "", fatherPhone: "",
    fatherEmail: "", fatherOccupation: "",
    motherName: "", motherPhone: "",
    class: "",
    rollNo: "", admissionDate: "",
    previousSchool: "",
  });

  const updateForm = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));

  useEffect(() => {
    const loadClassSections = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/class-sections`, {
          headers: { ...authHeaders() },
          credentials: "include",
        });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload?.message || "Failed to load classes");
        setClassSections((payload.items || []) as ClassSectionItem[]);
      } catch (e) {
        toast({
          variant: "destructive",
          title: "Could not load classes",
          description: e instanceof Error ? e.message : "Try again later.",
        });
        setClassSections([]);
      }
    };
    loadClassSections();
  }, [toast]);

  const titleName = useMemo(() => {
    const name = `${form.firstName} ${form.lastName}`.trim();
    return name || loadedName || "Student";
  }, [form.firstName, form.lastName, loadedName]);

  const classSectionOptions = useMemo(() => {
    const options: { value: string; label: string }[] = [];
    for (const row of classSections) {
      const cls = (row.class || "").trim();
      if (!cls) continue;
      const sections = (row.sections || "")
        .split(",")
        .map((s) => s.replace(/\s/g, "").trim().toUpperCase())
        .filter(Boolean);
      if (sections.length === 0) {
        options.push({ value: `${row.id}::`, label: cls });
        continue;
      }
      for (const sec of sections) {
        options.push({ value: `${row.id}::${sec}`, label: `${cls}-${sec}` });
      }
    }
    const byValue = new Map(options.map((o) => [o.value, o]));
    return Array.from(byValue.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [classSections]);

  const splitClassSection = (value: string) => {
    const raw = value.trim();
    if (!raw) return { classSectionId: null as string | null, section: "" };
    const [id, section = ""] = raw.split("::");
    return { classSectionId: id || null, section: section.trim() };
  };

  useEffect(() => {
    if (!isEdit) return;
    if (!studentId) {
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/students/${encodeURIComponent(studentId)}`, {
          headers: { ...authHeaders() },
          credentials: "include",
        });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload?.message || "Failed to load student");

        const item = payload.item as any;
        setLoadedName(item.fullName || `${item.firstName || ""} ${item.lastName || ""}`.trim());
        setForm({
          firstName: item.firstName || "",
          lastName: item.lastName || "",
          dob: item.dob || "",
          gender: item.gender || "",
          bloodGroup: item.bloodGroup || "",
          religion: item.religion || "",
          category: item.category || "",
          aadhar: item.aadhar || "",
          phone: item.phone || "",
          email: item.email || "",
          address: item.address || "",
          fatherName: item.guardian?.fatherName || "",
          fatherPhone: item.guardian?.fatherPhone || "",
          fatherEmail: item.guardian?.fatherEmail || "",
          fatherOccupation: item.guardian?.fatherOccupation || "",
          motherName: item.guardian?.motherName || "",
          motherPhone: item.guardian?.motherPhone || "",
          class: `${item.classSectionId || ""}::${item.section || ""}`.trim(),
          rollNo: item.rollNo !== null && item.rollNo !== undefined ? String(item.rollNo) : "",
          admissionDate: item.admissionDate || "",
          previousSchool: item.previousSchool || "",
        });
      } catch (e) {
        toast({
          variant: "destructive",
          title: "Could not load student",
          description: e instanceof Error ? e.message : "Try again later.",
        });
        navigate("/students");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [isEdit, navigate, studentId, toast]);

  const handleSave = async () => {
    if (!form.firstName.trim() || !form.lastName.trim()) {
      toast({ variant: "destructive", title: "Missing fields", description: "First name and last name are required." });
      return;
    }

    setSaving(true);
    try {
      const body = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        dob: form.dob || "",
        gender: form.gender || "",
        bloodGroup: form.bloodGroup || "",
        religion: form.religion || "",
        category: form.category || "",
        aadhar: form.aadhar || "",
        phone: form.phone || "",
        email: form.email || "",
        address: form.address || "",
        fatherName: form.fatherName || "",
        fatherPhone: form.fatherPhone || "",
        fatherEmail: form.fatherEmail || "",
        fatherOccupation: form.fatherOccupation || "",
        motherName: form.motherName || "",
        motherPhone: form.motherPhone || "",
        ...splitClassSection(form.class || ""),
        rollNo: form.rollNo ? Number(form.rollNo) : null,
        admissionDate: form.admissionDate || "",
        previousSchool: form.previousSchool || "",
        status: "Active",
      };

      const url = isEdit
        ? `${API_BASE_URL}/students/${encodeURIComponent(studentId)}`
        : `${API_BASE_URL}/students`;
      const method = isEdit ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.message || "Failed to save student");

      toast({
        title: isEdit ? "Student Updated" : "Student Created",
        description: `${body.firstName} ${body.lastName} has been ${isEdit ? "updated" : "admitted"} successfully.`,
      });
      navigate("/students");
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Save failed",
        description: e instanceof Error ? e.message : "Could not save student.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1000px]">
      <PageHeader
        title={isEdit ? `Edit Student — ${titleName}` : "New Admission"}
        subtitle={isEdit ? "Update student information" : "Complete the admission form to enroll a new student"}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Students", href: "/students" }, { label: isEdit ? "Edit" : "New Admission" }]}
      />

      {/* Step Indicator */}
      <div className="bg-card rounded-lg border shadow-sm p-4 animate-fade-in">
        <div className="flex items-center justify-between">
          {steps.map((step, i) => (
            <button key={i} onClick={() => setCurrentStep(i)} className="flex items-center gap-2 flex-1">
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-colors",
                i === currentStep ? "bg-accent text-accent-foreground" : i < currentStep ? "bg-success text-success-foreground" : "bg-secondary text-muted-foreground"
              )}>{i + 1}</div>
              <span className={cn("text-xs font-medium hidden md:block", i === currentStep ? "text-foreground" : "text-muted-foreground")}>{step}</span>
              {i < steps.length - 1 && <div className="flex-1 h-px bg-border mx-2" />}
            </button>
          ))}
        </div>
      </div>

      {/* Form Content */}
      <div className="bg-card rounded-lg border shadow-sm p-6 animate-fade-in">
        {loading ? (
          <div className="text-sm text-muted-foreground">Loading student…</div>
        ) : (
          <>
            {currentStep === 0 && (
              <div className="space-y-5">
                <h3 className="text-sm font-semibold">Personal Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2"><Label className="text-xs">First Name *</Label><Input value={form.firstName} onChange={e => updateForm("firstName", e.target.value)} placeholder="Enter first name" /></div>
                  <div className="space-y-2"><Label className="text-xs">Last Name *</Label><Input value={form.lastName} onChange={e => updateForm("lastName", e.target.value)} placeholder="Enter last name" /></div>
                  <div className="space-y-2"><Label className="text-xs">Date of Birth *</Label><Input type="date" value={form.dob} onChange={e => updateForm("dob", e.target.value)} /></div>
                  <div className="space-y-2">
                    <Label className="text-xs">Gender *</Label>
                    <Select value={form.gender} onValueChange={v => updateForm("gender", v)}>
                      <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
                      <SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Blood Group</Label>
                    <Select value={form.bloodGroup} onValueChange={v => updateForm("bloodGroup", v)}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>{["A+","A-","B+","B-","AB+","AB-","O+","O-"].map(bg => <SelectItem key={bg} value={bg}>{bg}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label className="text-xs">Religion</Label><Input value={form.religion} onChange={e => updateForm("religion", e.target.value)} placeholder="Religion" /></div>
                  <div className="space-y-2">
                    <Label className="text-xs">Category</Label>
                    <Select value={form.category} onValueChange={v => updateForm("category", v)}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>{["general","obc","sc","st","ews"].map(c => <SelectItem key={c} value={c}>{c.toUpperCase()}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label className="text-xs">Aadhar Number</Label><Input value={form.aadhar} onChange={e => updateForm("aadhar", e.target.value)} placeholder="XXXX-XXXX-XXXX" /></div>
                  <div className="space-y-2"><Label className="text-xs">Phone</Label><Input value={form.phone} onChange={e => updateForm("phone", e.target.value)} placeholder="Phone number" /></div>
                  <div className="space-y-2"><Label className="text-xs">Email</Label><Input type="email" value={form.email} onChange={e => updateForm("email", e.target.value)} placeholder="Email address" /></div>
                </div>
                <div className="space-y-2"><Label className="text-xs">Address</Label><Textarea value={form.address} onChange={e => updateForm("address", e.target.value)} placeholder="Full address" /></div>
              </div>
            )}

            {currentStep === 1 && (
              <div className="space-y-5">
                <h3 className="text-sm font-semibold">Guardian / Parent Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2"><Label className="text-xs">Father's Name *</Label><Input value={form.fatherName} onChange={e => updateForm("fatherName", e.target.value)} /></div>
                  <div className="space-y-2"><Label className="text-xs">Father's Phone *</Label><Input value={form.fatherPhone} onChange={e => updateForm("fatherPhone", e.target.value)} /></div>
                  <div className="space-y-2"><Label className="text-xs">Father's Email</Label><Input value={form.fatherEmail} onChange={e => updateForm("fatherEmail", e.target.value)} /></div>
                  <div className="space-y-2"><Label className="text-xs">Father's Occupation</Label><Input value={form.fatherOccupation} onChange={e => updateForm("fatherOccupation", e.target.value)} /></div>
                  <div className="space-y-2"><Label className="text-xs">Mother's Name</Label><Input value={form.motherName} onChange={e => updateForm("motherName", e.target.value)} /></div>
                  <div className="space-y-2"><Label className="text-xs">Mother's Phone</Label><Input value={form.motherPhone} onChange={e => updateForm("motherPhone", e.target.value)} /></div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-5">
                <h3 className="text-sm font-semibold">Academic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs">Class & Section *</Label>
                    <Select value={form.class} onValueChange={(v) => updateForm("class", v)}>
                      <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                      <SelectContent>
                        {classSectionOptions.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label className="text-xs">Roll Number</Label><Input value={form.rollNo} onChange={e => updateForm("rollNo", e.target.value)} /></div>
                  <div className="space-y-2"><Label className="text-xs">Admission Date</Label><Input type="date" value={form.admissionDate} onChange={e => updateForm("admissionDate", e.target.value)} /></div>
                  <div className="space-y-2 md:col-span-2"><Label className="text-xs">Previous School</Label><Input value={form.previousSchool} onChange={e => updateForm("previousSchool", e.target.value)} placeholder="Name of previous school" /></div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-5">
                <h3 className="text-sm font-semibold">Documents</h3>
                <FileUpload label="Upload student documents" accept=".pdf,.jpg,.png,.doc,.docx" />
              </div>
            )}
          </>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button variant="outline" disabled={currentStep === 0} onClick={() => setCurrentStep(s => s - 1)} className="gap-1.5">
          <ArrowLeft className="h-4 w-4" /> Previous
        </Button>
        <div className="flex items-center gap-2">
          {currentStep < steps.length - 1 ? (
            <Button
              onClick={() => setCurrentStep((s) => s + 1)}
              disabled={loading}
              className="bg-accent text-accent-foreground hover:bg-orange-dark gap-1.5"
            >
              Next <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={handleSave}
              disabled={loading || saving}
              className="bg-accent text-accent-foreground hover:bg-orange-dark gap-1.5"
            >
              <Save className="h-4 w-4" />{" "}
              {saving ? "Saving..." : isEdit ? "Update Student" : "Save & Admit"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
