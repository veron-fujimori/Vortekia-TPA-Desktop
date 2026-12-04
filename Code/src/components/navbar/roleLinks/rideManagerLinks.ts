import { NavLink } from "../types";

export const rideManagerLinks: NavLink[] = [
  { to: "/customer-viewRides", label: "Ride Gallery" },
  { to: "/rideManager-assignRideStaff", label: "Assign Ride Staff" },
  { to: "/rideManager-proposeNewRide", label: "Propose New Ride" },
  { to: "/rideManager-updateRide", label: "Modify Rides" },
  { to: "/rideManager-ProposeRideDeletion", label: "Propose Delete Ride" },
  {
    to: "/maintenanceStaff-submitMaintenanceReport",
    label: "Submit Maintenance Request",
  },
  {
    to: "/contactCnmOa",
    label: "Care Maintenance OA",
  },
  { to: "/viewDivisionGroupChat", label: "Operational Division Group" },
  {
    to: "/viewGroupChat0",
    label: "Vortekia Group",
  },
];
