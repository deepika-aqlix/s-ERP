import { PageHeader } from "@/components/erp/PageHeader";
import { KPICard } from "@/components/erp/KPICard";
import { StatusBadge } from "@/components/erp/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const stages = [
  { name: "New", count: 24, color: "bg-blue-100 border-blue-300", items: [
    { name: "Aarav Mehta", class: "Class 5", date: "28 Mar 2026", source: "Walk-in" },
    { name: "Priya Singh", class: "Class 3", date: "27 Mar 2026", source: "Website" },
    { name: "Rohan Gupta", class: "Class 8", date: "26 Mar 2026", source: "Referral" },
  ]},
  { name: "Follow-up", count: 18, color: "bg-amber-100 border-amber-300", items: [
    { name: "Sneha Joshi", class: "Class 6", date: "25 Mar 2026", source: "Social Media" },
    { name: "Karan Patel", class: "Class 2", date: "24 Mar 2026", source: "Walk-in" },
  ]},
  { name: "Pending", count: 12, color: "bg-orange-100 border-orange-300", items: [
    { name: "Anika Sharma", class: "Class 1", date: "22 Mar 2026", source: "Newspaper" },
    { name: "Vivek Kumar", class: "Class 9", date: "20 Mar 2026", source: "Referral" },
  ]},
  { name: "Converted", count: 45, color: "bg-green-100 border-green-300", items: [
    { name: "Diya Reddy", class: "Class 4", date: "18 Mar 2026", source: "Website" },
  ]},
  { name: "Dropped", count: 8, color: "bg-red-100 border-red-300", items: [
    { name: "Amit Verma", class: "Class 7", date: "15 Mar 2026", source: "Walk-in" },
  ]},
];

export default function AdmissionPipeline() {
  return (
    <div className="space-y-6 max-w-[1400px]">
      <PageHeader
        title="Admission Pipeline"
        subtitle="Track enquiries across admission stages"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Admissions" }, { label: "Pipeline" }]}
        actions={<Button>+ New Enquiry</Button>}
      />
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <KPICard title="Total Enquiries" value="107" trend={{ value: 12, isPositive: true }} variant="blue" />
        <KPICard title="New" value="24" variant="default" />
        <KPICard title="Follow-up" value="18" variant="amber" />
        <KPICard title="Converted" value="45" variant="green" />
        <KPICard title="Conversion Rate" value="42%" trend={{ value: 5, isPositive: true }} variant="green" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 overflow-x-auto">
        {stages.map(stage => (
          <Card key={stage.name} className={`border-t-4 ${stage.color}`}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex justify-between">
                <span>{stage.name}</span>
                <span className="bg-muted rounded-full px-2 py-0.5 text-xs">{stage.count}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {stage.items.map((item, i) => (
                <div key={i} className="p-3 bg-background rounded-lg border text-xs space-y-1 cursor-pointer hover:shadow-md transition-shadow">
                  <div className="font-semibold text-sm">{item.name}</div>
                  <div className="text-muted-foreground">{item.class}</div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>{item.date}</span>
                    <span>{item.source}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
