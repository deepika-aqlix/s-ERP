import { PageHeader } from "@/components/erp/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { Button } from "@/components/ui/button";
import { Megaphone } from "lucide-react";

const announcements = [
  { title: "Annual Day Celebration", date: "03 Apr 2026", audience: "All", priority: "High", content: "Annual Day will be celebrated on 20th April. All students must participate in at least one activity.", status: "Published" },
  { title: "PTM Schedule", date: "01 Apr 2026", audience: "Parents", priority: "Medium", content: "Parent-Teacher Meeting scheduled for 15th April, 10 AM - 1 PM.", status: "Published" },
  { title: "Summer Uniform Notice", date: "28 Mar 2026", audience: "Students", priority: "Medium", content: "Students must switch to summer uniforms from 1st April.", status: "Published" },
  { title: "Fee Payment Reminder", date: "25 Mar 2026", audience: "Parents", priority: "High", content: "Last date for fee payment is 31st March. Late fee will be applicable.", status: "Published" },
  { title: "Staff Training Workshop", date: "22 Mar 2026", audience: "Staff", priority: "Low", content: "Mandatory training on new ERP system on 28th March.", status: "Draft" },
];

export default function Announcements() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Announcements" subtitle="Create and manage announcements"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Communication" }, { label: "Announcements" }]}
        actions={<Button><Megaphone className="h-4 w-4 mr-2" />New Announcement</Button>}
      />
      <div className="space-y-3">
        {announcements.map((a, i) => (
          <Card key={i} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="font-semibold">{a.title}</div>
                  <div className="text-sm text-muted-foreground">{a.content}</div>
                  <div className="flex gap-2 mt-2">
                    <StatusBadge status={a.status === "Published" ? "active" : "draft"} label={a.status} />
                    <StatusBadge status={a.priority === "High" ? "overdue" : a.priority === "Medium" ? "pending" : "active"} label={a.priority} />
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{a.audience}</span>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">{a.date}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
