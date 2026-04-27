import { useState } from "react";
import { PageHeader } from "@/components/erp/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";

const masterData: Record<string, { items: string[] }> = {
  "Fee Types": { items: ["Tuition Fee", "Admission Fee", "Exam Fee", "Transport Fee", "Lab Fee", "Library Fee", "Sports Fee", "Activity Fee"] },
  "Departments": { items: ["Mathematics", "English", "Science", "Hindi", "Social Science", "Computer Science", "Physical Education", "Art & Craft"] },
  "Designations": { items: ["Principal", "Vice Principal", "Senior Teacher", "Teacher", "Lab Assistant", "Librarian", "Clerk", "Peon"] },
  "Categories": { items: ["General", "OBC", "SC", "ST", "EWS", "NRI", "Foreign National"] },
  "Document Types": { items: ["Birth Certificate", "Aadhar Card", "Transfer Certificate", "Report Card", "Passport", "Medical Certificate", "Income Certificate"] },
  "Payment Modes": { items: ["Cash", "Cheque", "Bank Transfer", "UPI", "Online", "DD", "Credit Card", "Debit Card"] },
  "Holiday Types": { items: ["National Holiday", "Festival", "School Event", "Weather", "Emergency", "Vacation", "Staff Training"] },
};

export default function MasterSetup() {
  const [tab, setTab] = useState("Fee Types");

  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Master Setup" subtitle="Configure system masters and lookups"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Settings" }, { label: "Masters" }]}
      />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="flex-wrap h-auto gap-1">
          {Object.keys(masterData).map(k => <TabsTrigger key={k} value={k} className="text-xs">{k}</TabsTrigger>)}
        </TabsList>
        {Object.entries(masterData).map(([key, { items }]) => (
          <TabsContent key={key} value={key}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">{key}</CardTitle>
                <Button size="sm" onClick={() => toast.success(`New ${key.slice(0, -1)} added!`)}><Plus className="h-4 w-4 mr-1" />Add</Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader><TableRow><TableHead>#</TableHead><TableHead>Name</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {items.map((item, i) => (
                      <TableRow key={i}>
                        <TableCell>{i + 1}</TableCell>
                        <TableCell className="font-medium">{item}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" className="h-8 w-8"><Pencil className="h-3.5 w-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
