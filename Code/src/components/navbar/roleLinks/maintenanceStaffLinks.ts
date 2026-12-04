import { NavLink } from "../types";

export const maintenanceStaffLinks: NavLink[] = [
  // { to: "/", label: "View Maintenance Report" },
  {
    to: "/maintenanceStaff-submitMaintenanceReport",
    label: "Submit Maintenance Report",
  },
  {
    to: "/maintenanceManager-updateMaintenanceReport",
    label: "Update Maintenance Report",
  },
  // { to: "/", label: "View Assigned Maintenance" },
  // { to: "/", label: "View Maintenance Schedule" },
  // { to: "/", label: "Care and Maintenance Group" },
  {
    to: "/careAndMaintenance-OA",
    label: "Care Maintenance OA",
  },
  { to: "/viewDivisionGroupChat", label: "Maintenance Division Group" },
  {
    to: "/viewGroupChat0",
    label: "Vortekia Group",
  },
];
