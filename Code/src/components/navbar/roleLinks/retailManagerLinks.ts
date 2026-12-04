import { NavLink } from "../types";

export const retailManagerLinks: NavLink[] = [
  { to: "/retailManager-addSouvenirToStore", label: "Add New Souvenir" },
  { to: "/retailManager-updateSouvenirs", label: "Update Souvenir" },
  { to: "/retailManager-deleteSouvenirs", label: "Remove Souvenir" },
  { to: "/customer-viewStore", label: "View Store" },
  { to: "/retailManager-updateStore", label: "Update Store" },
  { to: "/retailManager-proposeNewStore", label: "Propose New Store" },
  { to: "/retailManager-deleteStore", label: "Propose Delete Store" },
  { to: "/retailManager-allocateSales", label: "Assign Sales Associate" },
  { to: "/retailManager-viewStoreDailyIncome", label: "View All Store Income" },
  { to: "/viewDivisionGroupChat", label: "Marketing Division Group" },
  {
    to: "/viewGroupChat0",
    label: "Vortekia Group",
  },
];
