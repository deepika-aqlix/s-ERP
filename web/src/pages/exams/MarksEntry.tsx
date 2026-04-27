import { useState } from "react";
import { PageHeader } from "@/components/erp/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const initialStudents = [
  { id: 1, roll: "101", name: "Aarav Sharma", maxMarks: 100, obtained: 87, grade: "A" },
  { id: 2, roll: "102", name: "Priya Patel", maxMarks: 100, obtained: 92, grade: "A+" },
  { id: 3, roll: "103", name: "Rohan Gupta", maxMarks: 100, obtained: 45, grade: "C" },
  { id: 4, roll: "104", name: "Sneha Joshi", maxMarks: 100, obtained: 78, grade: "B+" },
  { id: 5, roll: "105", name: "Karan Singh", maxMarks: 100, obtained: 65, grade: "B" },
  { id: 6, roll: "106", name: "Diya Reddy", maxMarks: 100, obtained: 71, grade: "B" },
  { id: 7, roll: "107", name: "Vivek Kumar", maxMarks: 100, obtained: 32, grade: "F" },
  { id: 8, roll: "108", name: "Anika Verma", maxMarks: 100, obtained: 88, grade: "A" },
];

export default function MarksEntry() {
  const [students, setStudents] = useState(initialStudents);

  const updateMarks = (id: number, marks: number) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, obtained: marks, grade: marks >= 90 ? "A+" : marks >= 80 ? "A" : marks >= 70 ? "B+" : marks >= 60 ? "B" : marks >= 50 ? "C" : marks >= 33 ? "D" : "F" } : s));
  };

  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Marks Entry" subtitle="Enter and update student exam marks"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Exams" }, { label: "Marks Entry" }]}
        actions={<Button onClick={() => toast.success("Marks saved successfully!")}>Save Marks</Button>}
      />
      <div className="flex gap-2 flex-wrap">
        <Select><SelectTrigger className="w-[130px]"><SelectValue placeholder="Exam" /></SelectTrigger>
          <SelectContent><SelectItem value="mid">Mid Term</SelectItem><SelectItem value="final">Final</SelectItem><SelectItem value="unit1">Unit Test 1</SelectItem></SelectContent></Select>
        <Select><SelectTrigger className="w-[130px]"><SelectValue placeholder="Class" /></SelectTrigger>
          <SelectContent>{["10-A","10-B","9-A","9-B"].map(c=><SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
        <Select><SelectTrigger className="w-[130px]"><SelectValue placeholder="Subject" /></SelectTrigger>
          <SelectContent>{["Mathematics","English","Science","Hindi","SST"].map(s=><SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Class 10-A — Mathematics — Mid Term Exam</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow>
              <TableHead>Roll</TableHead><TableHead>Name</TableHead><TableHead>Max Marks</TableHead><TableHead>Obtained</TableHead><TableHead>Grade</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {students.map(s => (
                <TableRow key={s.id}>
                  <TableCell>{s.roll}</TableCell><TableCell className="font-medium">{s.name}</TableCell>
                  <TableCell>{s.maxMarks}</TableCell>
                  <TableCell><Input type="number" className="w-20 h-8" value={s.obtained} onChange={e => updateMarks(s.id, Number(e.target.value))} min={0} max={s.maxMarks} /></TableCell>
                  <TableCell><span className={`px-2 py-1 rounded text-xs font-medium ${s.grade === "F" ? "bg-red-100 text-red-700" : s.grade.startsWith("A") ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>{s.grade}</span></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
