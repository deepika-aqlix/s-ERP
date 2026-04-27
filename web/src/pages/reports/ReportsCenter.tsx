import { PageHeader } from "@/components/erp/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, BarChart3, Users, IndianRupee, BookOpen, Bus, ClipboardCheck } from "lucide-react";

const reportCategories = [
  { title: "Student Reports", icon: Users, reports: ["Student List", "Class-wise Summary", "Category-wise Report", "RTE Summary", "Student Strength", "Age-wise Report"] },
  { title: "Fee Reports", icon: IndianRupee, reports: ["Collection Report", "Pending Dues", "Class-wise Collection", "Mode-wise Collection", "Concession Report", "Defaulter List"] },
  { title: "Attendance Reports", icon: ClipboardCheck, reports: ["Daily Attendance", "Monthly Register", "Student-wise Report", "Class-wise Report", "Staff Attendance", "Late Comers"] },
  { title: "Exam Reports", icon: BookOpen, reports: ["Result Sheet", "Rank List", "Subject Analysis", "Topper List", "Fail List", "Grade Distribution"] },
  { title: "Transport Reports", icon: Bus, reports: ["Route Summary", "Student Transport List", "Vehicle Utilization", "Fee Collection", "Driver Report", "Pickup Schedule"] },
  { title: "Financial Reports", icon: BarChart3, reports: ["Income Summary", "Expense Summary", "Profit & Loss", "Cashbook Report", "Voucher Report", "Budget vs Actual"] },
];

export default function ReportsCenter() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader title="Reports Center" subtitle="Generate and download reports across all modules"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Reports" }]}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reportCategories.map((cat, i) => (
          <Card key={i} className="hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <cat.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold">{cat.title}</h3>
              </div>
              <div className="space-y-2">
                {cat.reports.map((r, j) => (
                  <div key={j} className="flex items-center justify-between py-1.5 px-2 rounded hover:bg-muted/50 cursor-pointer text-sm group">
                    <span>{r}</span>
                    <Download className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
