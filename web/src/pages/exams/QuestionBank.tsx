import { PageHeader } from "@/components/erp/PageHeader";
import { DataTable } from "@/components/erp/DataTable";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { KPICard } from "@/components/erp/KPICard";
import { Button } from "@/components/ui/button";

const questions = [
  { id: 1, subject: "Mathematics", topic: "Quadratic Equations", type: "MCQ", difficulty: "Medium", marks: 2, createdBy: "Mr. Thakur", status: "Approved" },
  { id: 2, subject: "Mathematics", topic: "Trigonometry", type: "Short Answer", difficulty: "Hard", marks: 5, createdBy: "Mr. Thakur", status: "Approved" },
  { id: 3, subject: "Science", topic: "Chemical Reactions", type: "MCQ", difficulty: "Easy", marks: 1, createdBy: "Mrs. Sharma", status: "Approved" },
  { id: 4, subject: "English", topic: "Comprehension", type: "Long Answer", difficulty: "Medium", marks: 10, createdBy: "Mrs. Gupta", status: "Draft" },
  { id: 5, subject: "Science", topic: "Light & Reflection", type: "MCQ", difficulty: "Medium", marks: 2, createdBy: "Mr. Verma", status: "Approved" },
  { id: 6, subject: "Hindi", topic: "Grammar", type: "Short Answer", difficulty: "Easy", marks: 3, createdBy: "Mrs. Kapoor", status: "Pending" },
  { id: 7, subject: "SST", topic: "French Revolution", type: "Long Answer", difficulty: "Hard", marks: 8, createdBy: "Mr. Singh", status: "Approved" },
];

const columns = [
  { key: "subject" as const, label: "Subject", sortable: true },
  { key: "topic" as const, label: "Topic" },
  { key: "type" as const, label: "Type" },
  { key: "difficulty" as const, label: "Difficulty", render: (v: string) => <StatusBadge status={v === "Easy" ? "active" : v === "Medium" ? "pending" : "dropped"} label={v} /> },
  { key: "marks" as const, label: "Marks" },
  { key: "createdBy" as const, label: "Created By" },
  { key: "status" as const, label: "Status", render: (v: string) => <StatusBadge status={v === "Approved" ? "approved" : v === "Draft" ? "draft" : "pending"} label={v} /> },
];

export default function QuestionBank() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Question Bank" subtitle="Manage questions for exam papers"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Exams" }, { label: "Question Bank" }]}
        actions={<Button>+ Add Question</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard title="Total Questions" value="1,245" variant="blue" />
        <KPICard title="Subjects" value="8" variant="default" />
        <KPICard title="Approved" value="1,102" variant="green" />
        <KPICard title="Pending Review" value="42" variant="amber" />
      </div>
      <DataTable data={questions} columns={columns} searchKey="topic" />
    </div>
  );
}
