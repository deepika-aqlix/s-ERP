import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/erp/PageHeader";
import { FileUpload } from "@/components/erp/FileUpload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function StaffForm({ mode = "create" }: { mode?: "create" | "edit" }) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const isEdit = mode === "edit";

  const handleSave = () => {
    toast({ title: isEdit ? "Staff Updated" : "Staff Added", description: `Staff member has been ${isEdit ? "updated" : "enrolled"} successfully.` });
    navigate("/staff");
  };

  return (
    <div className="space-y-6 max-w-[1000px]">
      <PageHeader
        title={isEdit ? "Edit Staff" : "Add Staff"}
        subtitle={isEdit ? "Update staff information" : "Enroll a new staff member"}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Staff", href: "/staff" }, { label: isEdit ? "Edit" : "Add Staff" }]}
      />

      <div className="bg-card rounded-lg border shadow-sm p-6 animate-fade-in space-y-5">
        <h3 className="text-sm font-semibold">Personal Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2"><Label className="text-xs">Full Name *</Label><Input defaultValue={isEdit ? "Dr. Meera Krishnan" : ""} placeholder="Full name" /></div>
          <div className="space-y-2"><Label className="text-xs">Email *</Label><Input type="email" defaultValue={isEdit ? "meera.k@school.com" : ""} placeholder="Email" /></div>
          <div className="space-y-2"><Label className="text-xs">Phone *</Label><Input defaultValue={isEdit ? "9876543001" : ""} placeholder="Phone" /></div>
          <div className="space-y-2"><Label className="text-xs">Date of Birth</Label><Input type="date" defaultValue={isEdit ? "1985-03-12" : ""} /></div>
          <div className="space-y-2">
            <Label className="text-xs">Gender</Label>
            <Select defaultValue={isEdit ? "female" : undefined}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem></SelectContent></Select>
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Department *</Label>
            <Select defaultValue={isEdit ? "mathematics" : undefined}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent>{["Mathematics","Science","English","Hindi","Computer Science","Physical Ed.","Admin","Accounts","Transport"].map(d => <SelectItem key={d} value={d.toLowerCase()}>{d}</SelectItem>)}</SelectContent></Select>
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Designation *</Label>
            <Select defaultValue={isEdit ? "hod" : undefined}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent>{["HOD","Senior Teacher","Teacher","Lab Incharge","Accountant","Front Office","Sports Coach","Transport Manager"].map(d => <SelectItem key={d} value={d.toLowerCase()}>{d}</SelectItem>)}</SelectContent></Select>
          </div>
          <div className="space-y-2"><Label className="text-xs">Join Date</Label><Input type="date" defaultValue={isEdit ? "2018-06-15" : ""} /></div>
          <div className="space-y-2"><Label className="text-xs">Qualification</Label><Input defaultValue={isEdit ? "Ph.D. Mathematics" : ""} placeholder="Qualification" /></div>
          <div className="space-y-2"><Label className="text-xs">Experience</Label><Input defaultValue={isEdit ? "12 years" : ""} placeholder="Years of experience" /></div>
        </div>
        <div className="space-y-2"><Label className="text-xs">Address</Label><Textarea defaultValue={isEdit ? "15, Jayanagar, Bangalore - 560011" : ""} placeholder="Full address" /></div>
      </div>

      <div className="bg-card rounded-lg border shadow-sm p-6 animate-fade-in space-y-5">
        <h3 className="text-sm font-semibold">Bank & Salary Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2"><Label className="text-xs">Bank Name</Label><Input defaultValue={isEdit ? "SBI" : ""} /></div>
          <div className="space-y-2"><Label className="text-xs">Account Number</Label><Input defaultValue={isEdit ? "XXXXXXXX1234" : ""} /></div>
          <div className="space-y-2"><Label className="text-xs">IFSC Code</Label><Input defaultValue={isEdit ? "SBIN0001234" : ""} /></div>
          <div className="space-y-2"><Label className="text-xs">Monthly Salary</Label><Input type="number" defaultValue={isEdit ? "65000" : ""} /></div>
          <div className="space-y-2"><Label className="text-xs">PAN Number</Label><Input defaultValue={isEdit ? "ABCDE1234F" : ""} /></div>
          <div className="space-y-2"><Label className="text-xs">EPF Number</Label><Input defaultValue={isEdit ? "KA/BNG/12345" : ""} /></div>
        </div>
      </div>

      <div className="bg-card rounded-lg border shadow-sm p-6 animate-fade-in">
        <FileUpload label="Upload Documents (Resume, ID Proof, Certificates)" />
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => navigate("/staff")}>Cancel</Button>
        <Button onClick={handleSave} className="bg-accent text-accent-foreground hover:bg-orange-dark gap-1.5"><Save className="h-4 w-4" /> {isEdit ? "Update" : "Save"}</Button>
      </div>
    </div>
  );
}
