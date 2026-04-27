import { createContext, useContext, ReactNode, useEffect, useMemo, useState } from "react";
import { AUTH_USER_CHANGED_EVENT, getStoredAuthUser, type AuthUser } from "@/lib/auth";

export type UserRole = "Admin" | "Teacher" | "Staff";

interface RolePermissions {
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canAccessFinance: boolean;
  canManageStaff: boolean;
  canManageSettings: boolean;
  canMarkAttendance: boolean;
  canEntryMarks: boolean;
  canViewReports: boolean;
  canManageTransport: boolean;
  canManageAdmissions: boolean;
}

const rolePermissions: Record<UserRole, RolePermissions> = {
  Admin: {
    canCreate: true, canEdit: true, canDelete: true,
    canAccessFinance: true, canManageStaff: true, canManageSettings: true,
    canMarkAttendance: true, canEntryMarks: true, canViewReports: true,
    canManageTransport: true, canManageAdmissions: true,
  },
  Teacher: {
    canCreate: true, canEdit: true, canDelete: false,
    canAccessFinance: false, canManageStaff: false, canManageSettings: false,
    canMarkAttendance: true, canEntryMarks: true, canViewReports: true,
    canManageTransport: false, canManageAdmissions: false,
  },
  Staff: {
    canCreate: false, canEdit: false, canDelete: false,
    canAccessFinance: false, canManageStaff: false, canManageSettings: false,
    canMarkAttendance: true, canEntryMarks: false, canViewReports: false,
    canManageTransport: false, canManageAdmissions: true,
  },
};

interface RoleUser {
  name: string;
  initials: string;
  label: string;
}

const roleLabelMap: Record<UserRole, string> = {
  Admin: "Super Admin",
  Teacher: "Teacher",
  Staff: "Staff",
};

// Define which sidebar items are visible per role
export const sidebarAccess: Record<UserRole, string[]> = {
  Admin: [
    "Dashboard", "Admissions", "Academics", "Students", "Staff", "Attendance",
    "Timetable", "Fees & Finance", "Exams", "Transport", "Communication",
    "Library", "Hostel", "Inventory", "Visitors", "Helpdesk", "Documents",
    "Reports", "User Rights", "Settings",
  ],
  Teacher: [
    "Dashboard", "Academics", "Students", "Attendance", "Timetable",
    "Exams", "Communication", "Library", "Documents", "Reports",
  ],
  Staff: [
    "Dashboard", "Admissions", "Students", "Attendance", "Timetable",
    "Communication", "Library", "Visitors", "Helpdesk", "Documents",
  ],
};

interface RoleContextType {
  role: UserRole;
  permissions: RolePermissions;
  user: RoleUser;
  hasAccess: (module: string) => boolean;
}

const RoleContext = createContext<RoleContextType | null>(null);

export function RoleProvider({ children }: { children: ReactNode }) {
  const [authUser, setAuthUser] = useState<AuthUser | null>(() => getStoredAuthUser());

  useEffect(() => {
    const syncAuthUser = () => {
      setAuthUser(getStoredAuthUser());
    };

    window.addEventListener(AUTH_USER_CHANGED_EVENT, syncAuthUser);
    window.addEventListener("storage", syncAuthUser);
    return () => {
      window.removeEventListener(AUTH_USER_CHANGED_EVENT, syncAuthUser);
      window.removeEventListener("storage", syncAuthUser);
    };
  }, []);

  const role: UserRole = authUser?.role || "Staff";

  const initials = (authUser?.name || "User")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  const currentUser: RoleUser = {
    name: authUser?.name || "User",
    initials: initials || "U",
    label: roleLabelMap[role],
  };

  const value: RoleContextType = useMemo(
    () => ({
      role,
      permissions: rolePermissions[role],
      user: currentUser,
      hasAccess: (module: string) => sidebarAccess[role].includes(module),
    }),
    [role, currentUser]
  );

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used within RoleProvider");
  return ctx;
}
