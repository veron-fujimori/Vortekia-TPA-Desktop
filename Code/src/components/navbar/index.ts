import { customerLinks } from "./roleLinks/customerLinks";
import { customerServiceLinks } from "./roleLinks/customerServiceLinks";
import { lostAndFoundStaffLinks } from "./roleLinks/lostAndFoundStaffLinks";
import { rideManagerLinks } from "./roleLinks/rideManagerLinks";
import { rideStaffLinks } from "./roleLinks/rideStaffLinks";
import { fbSupervisorLinks } from "./roleLinks/fbSupervisorLinks";
import { chefLinks } from "./roleLinks/chefLinks";
import { waiterLinks } from "./roleLinks/waiterLinks";
import { maintenanceStaffLinks } from "./roleLinks/maintenanceStaffLinks";
import { maintenanceManagerLinks } from "./roleLinks/maintenanceManagerLinks";
import { retailManagerLinks } from "./roleLinks/retailManagerLinks";
import { salesAssociateLinks } from "./roleLinks/salesAssociateLinks";
import { ceoLinks } from "./roleLinks/ceoLinks";
import { cfoLinks } from "./roleLinks/cfoLinks";
import { cooLinks } from "./roleLinks/cooLinks";
import { RoleLinksMap } from "./types";

export const ROLE_LINKS: RoleLinksMap = {
  customer: customerLinks,
  "customer service": customerServiceLinks,
  "lost and found staff": lostAndFoundStaffLinks,
  "ride manager": rideManagerLinks,
  "ride staff": rideStaffLinks,
  "f&b supervisor": fbSupervisorLinks,
  chef: chefLinks,
  waiter: waiterLinks,
  "maintenance staff": maintenanceStaffLinks,
  "maintenance manager": maintenanceManagerLinks,
  "retail manager": retailManagerLinks,
  "sales associate": salesAssociateLinks,
  ceo: ceoLinks,
  cfo: cfoLinks,
  coo: cooLinks,
};
