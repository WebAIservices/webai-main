import type { Permission } from "@agency/shared/lib/auth/permissions";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: string;
  permission: Permission;
}

export const dashboardNav: { section: string; items: DashboardNavItem[] }[] = [
  {
    section: "Sales",
    items: [
      { label: "Overview", href: "/dashboard", icon: "layout-dashboard", permission: "dashboard:view" },
      { label: "Leads", href: "/dashboard/leads", icon: "users", permission: "leads:read" },
      { label: "Enquiries", href: "/dashboard/enquiries", icon: "inbox", permission: "enquiries:read" },
      { label: "Follow-ups", href: "/dashboard/follow-ups", icon: "bell", permission: "followups:read" },
      { label: "Meetings", href: "/dashboard/meetings", icon: "calendar", permission: "meetings:read" },
      { label: "Proposals", href: "/dashboard/proposals", icon: "file-text", permission: "proposals:read" },
    ],
  },
  {
    section: "Delivery",
    items: [
      { label: "Clients", href: "/dashboard/clients", icon: "building", permission: "clients:read" },
      { label: "Projects", href: "/dashboard/projects", icon: "folder", permission: "projects:read" },
      { label: "Tasks", href: "/dashboard/tasks", icon: "check-square", permission: "tasks:read" },
      { label: "Payments", href: "/dashboard/payments", icon: "wallet", permission: "payments:read" },
    ],
  },
  {
    section: "Workspace",
    items: [{ label: "Settings", href: "/dashboard/settings", icon: "settings", permission: "dashboard:view" }],
  },
];
