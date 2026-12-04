// types.ts - Define common types used across role files

export interface NavLink {
  to: string;
  label: string;
}

export type RoleLinksMap = {
  [role: string]: NavLink[];
};

export interface CustomerData {
  customer_id: number;
  customer_name: string;
  customer_role: string;
}

export interface StaffData {
  staff_id: number;
  staff_name: string;
  password: string;
  role: string;
}

export type UserData = CustomerData | StaffData;
export type UserType = "customer" | "staff" | null;
