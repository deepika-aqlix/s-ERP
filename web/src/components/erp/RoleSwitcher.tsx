import { useRole, UserRole } from "@/contexts/RoleContext";
import { Shield, GraduationCap, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const roleConfig: Record<UserRole, { label: string; icon: any; color: string }> = {
  Admin: { label: "Admin", icon: Shield, color: "bg-accent text-accent-foreground" },
  Teacher: { label: "Teacher", icon: GraduationCap, color: "bg-info text-info-foreground" },
  Staff: { label: "Staff", icon: Users, color: "bg-success text-success-foreground" },
};

export function RoleSwitcher() {
  const { role } = useRole();
  const config = roleConfig[role];
  const Icon = config.icon;

  return (
    <div className={cn("flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium", config.color)}>
      <Icon className="h-3.5 w-3.5" />
      {config.label}
    </div>
  );
}
