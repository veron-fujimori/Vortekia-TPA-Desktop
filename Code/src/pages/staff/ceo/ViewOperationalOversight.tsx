import type React from "react";
import { Link } from "react-router-dom";

export default function ViewOperationalOversight() {
  return (
    <div className="min-h-screen bg-gray-100">
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <NavSection title="Operational Division">
            <NavItem to="/customer-viewRides" label="Ride Gallery" />
            <NavItem
              to="/rideManager-assignRideStaff"
              label="Assign Ride Staff"
            />
            <NavItem
              to="/rideManager-proposeNewRide"
              label="Propose New Ride"
            />
            <NavItem to="/rideManager-updateRide" label="Modify Rides" />
            <NavItem
              to="/rideManager-ProposeRideDeletion"
              label="Propose Delete Ride"
            />
            <NavItem
              to="/maintenanceStaff-submitMaintenanceReport"
              label="Submit Maintenance Request"
            />
            <NavItem to="/contactCnmOa" label="Care Maintenance OA" />
            <NavItem to="/rideStaff-addQueue" label="Add Queue" />
            <NavItem to="/rideStaff-editQueue" label="Edit Queue" />
            <NavItem to="/rideStaff-removeQueue" label="Remove Queue" />
            <NavItem to="/rideStaff-viewQueue" label="View Queue" />
            <NavItem
              to="/viewDivisionGroupChat"
              label="Operational Division Group"
            />
          </NavSection>

          <NavSection title="Care and Maintenance Division">
            <NavItem
              to="/maintenanceStaff-submitMaintenanceReport"
              label="Submit Maintenance Report"
            />
            <NavItem
              to="/maintenanceManager-updateMaintenanceReport"
              label="Update Maintenance Report"
            />
            <NavItem
              to="/maintenanceStaff-viewReport"
              label="View Maintenance Report"
            />
            <NavItem
              to="/maintenanceManager-approveReport"
              label="Approve Maintenance Report"
            />
            <NavItem
              to="/maintenanceManager-deleteReport"
              label="Delete Maintenance Report"
            />
            <NavItem
              to="/maintenanceManager-viewRequest"
              label="View Maintenance Request"
            />
            <NavItem
              to="/maintenanceManager-approveRequest"
              label="Approve Maintenance Request"
            />
            <NavItem
              to="/maintenanceManager-declineRequest"
              label="Decline Maintenance Request"
            />
            <NavItem
              to="/maintenanceStaff-viewSchedule"
              label="View Maintenance Schedule"
            />
            <NavItem
              to="/maintenanceManager-updateSchedule"
              label="Update Maintenance Schedule"
            />
            <NavItem
              to="/maintenanceManager-removeSchedule"
              label="Remove Maintenance Schedule"
            />
            <NavItem to="/careAndMaintenance-OA" label="Care Maintenance OA" />
            <NavItem
              to="/viewDivisionGroupChat"
              label="Maintenance Division Group"
            />
          </NavSection>

          <NavSection title="Marketing Division">
            <NavItem to="/customer-viewStore" label="View Store" />
            <NavItem to="/retailManager-updateStore" label="Update Store" />
            <NavItem
              to="/retailManager-proposeNewStore"
              label="Propose Store"
            />
            <NavItem
              to="/retailManager-addSouvenirToStore"
              label="Add New Souvenir"
            />
            <NavItem
              to="/retailManager-updateSouvenirs"
              label="Update Souvenir"
            />
            <NavItem
              to="/retailManager-deleteSouvenirs"
              label="Remove Souvenir"
            />
            <NavItem
              to="/retailManager-allocateSales"
              label="Assign Sales Associate"
            />
            <NavItem
              to="/retailManager-viewAllIncome"
              label="View All Store Income"
            />
            <NavItem
              to="/viewDivisionGroupChat"
              label="Marketing Division Group"
            />
          </NavSection>
        </div>
      </main>
    </div>
  );
}

function NavSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h3 className="text-lg font-bold text-gray-700 mb-4 border-b pb-2">
        {title}
      </h3>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

function NavItem({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="block px-4 py-2 rounded-md text-gray-700 hover:bg-gray-100 transition"
    >
      {label}
    </Link>
  );
}
