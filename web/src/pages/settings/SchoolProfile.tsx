import { useEffect, useState, type ChangeEvent } from "react";
import { PageHeader } from "@/components/erp/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { authHeaders } from "@/lib/auth";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://127.0.0.1:4000";

type SchoolProfileForm = {
  schoolName: string;
  shortName: string;
  establishedYear: string;
  boardAffiliation: string;
  schoolType: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  chairman: string;
  principal: string;
  vicePrincipal: string;
  adminHead: string;
  currentAcademicYear: string;
  sessionStart: string;
  sessionEnd: string;
  workingDaysWeekly: string;
};

const emptyForm: SchoolProfileForm = {
  schoolName: "",
  shortName: "",
  establishedYear: "",
  boardAffiliation: "",
  schoolType: "",
  email: "",
  phone: "",
  website: "",
  address: "",
  chairman: "",
  principal: "",
  vicePrincipal: "",
  adminHead: "",
  currentAcademicYear: "",
  sessionStart: "",
  sessionEnd: "",
  workingDaysWeekly: "6",
};

export default function SchoolProfile() {
  const [form, setForm] = useState<SchoolProfileForm>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const updateField =
    (key: keyof SchoolProfileForm) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [key]: event.target.value }));
    };

  const loadProfile = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/school-profile`, {
        headers: { ...authHeaders() },
        credentials: "include",
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.message || "Failed to load school profile");

      const profile = payload.profile;
      setForm({
        schoolName: profile.schoolName || "",
        shortName: profile.shortName || "",
        establishedYear: String(profile.establishedYear || ""),
        boardAffiliation: profile.boardAffiliation || "",
        schoolType: profile.schoolType || "",
        email: profile.email || "",
        phone: profile.phone || "",
        website: profile.website || "",
        address: profile.address || "",
        chairman: profile.chairman || "",
        principal: profile.principal || "",
        vicePrincipal: profile.vicePrincipal || "",
        adminHead: profile.adminHead || "",
        currentAcademicYear: profile.currentAcademicYear || "",
        sessionStart: profile.sessionStart || "",
        sessionEnd: profile.sessionEnd || "",
        workingDaysWeekly: String(profile.workingDaysWeekly || 6),
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load school profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const saveProfile = async () => {
    setSaving(true);
    try {
      const payload = {
        schoolName: form.schoolName.trim(),
        shortName: form.shortName.trim(),
        establishedYear: Number(form.establishedYear),
        boardAffiliation: form.boardAffiliation.trim(),
        schoolType: form.schoolType.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        website: form.website.trim(),
        address: form.address.trim(),
        chairman: form.chairman.trim(),
        principal: form.principal.trim(),
        vicePrincipal: form.vicePrincipal.trim(),
        adminHead: form.adminHead.trim(),
        currentAcademicYear: form.currentAcademicYear.trim(),
        sessionStart: form.sessionStart,
        sessionEnd: form.sessionEnd,
        workingDaysWeekly: Number(form.workingDaysWeekly),
      };

      const response = await fetch(`${API_BASE_URL}/school-profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(),
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.message || "Failed to update school profile");

      toast.success("Profile updated");
      await loadProfile();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="School Profile" subtitle="Manage school information and branding"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Settings" }, { label: "School Profile" }]}
        actions={<Button onClick={saveProfile} disabled={loading || saving}>{saving ? "Saving..." : "Save Changes"}</Button>}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Basic Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>School Name</Label><Input value={form.schoolName} onChange={updateField("schoolName")} disabled={loading || saving} /></div>
            <div><Label>Short Name</Label><Input value={form.shortName} onChange={updateField("shortName")} disabled={loading || saving} /></div>
            <div><Label>Established Year</Label><Input value={form.establishedYear} onChange={updateField("establishedYear")} disabled={loading || saving} /></div>
            <div><Label>Board/Affiliation</Label><Input value={form.boardAffiliation} onChange={updateField("boardAffiliation")} disabled={loading || saving} /></div>
            <div><Label>School Type</Label><Input value={form.schoolType} onChange={updateField("schoolType")} disabled={loading || saving} /></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Contact Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Email</Label><Input value={form.email} onChange={updateField("email")} disabled={loading || saving} /></div>
            <div><Label>Phone</Label><Input value={form.phone} onChange={updateField("phone")} disabled={loading || saving} /></div>
            <div><Label>Website</Label><Input value={form.website} onChange={updateField("website")} disabled={loading || saving} /></div>
            <div><Label>Address</Label><Textarea value={form.address} onChange={updateField("address")} disabled={loading || saving} /></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Management</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Chairman</Label><Input value={form.chairman} onChange={updateField("chairman")} disabled={loading || saving} /></div>
            <div><Label>Principal</Label><Input value={form.principal} onChange={updateField("principal")} disabled={loading || saving} /></div>
            <div><Label>Vice Principal</Label><Input value={form.vicePrincipal} onChange={updateField("vicePrincipal")} disabled={loading || saving} /></div>
            <div><Label>Admin Head</Label><Input value={form.adminHead} onChange={updateField("adminHead")} disabled={loading || saving} /></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Academic Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Current Academic Year</Label><Input value={form.currentAcademicYear} onChange={updateField("currentAcademicYear")} disabled={loading || saving} /></div>
            <div><Label>Session Start</Label><Input type="date" value={form.sessionStart} onChange={updateField("sessionStart")} disabled={loading || saving} /></div>
            <div><Label>Session End</Label><Input type="date" value={form.sessionEnd} onChange={updateField("sessionEnd")} disabled={loading || saving} /></div>
            <div><Label>Working Days (Weekly)</Label><Input value={form.workingDaysWeekly} onChange={updateField("workingDaysWeekly")} disabled={loading || saving} /></div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
