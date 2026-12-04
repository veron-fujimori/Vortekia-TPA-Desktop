import type React from "react";
import { Link } from "react-router-dom";

export default function Developert() {
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Developer Tools</h1>
          <Link
            to="/"
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            Back to Home
          </Link>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <NavSection title="Create Account">
            <NavItem to="/login" label="Login" />
            <NavItem
              to="/customerService-createCustomer"
              label="Create Customer"
            />
            <NavItem to="/coo-createStaff" label="Create Staff" />
          </NavSection>

          <NavSection title="Restaurants">
            <NavItem
              to="/fbSupervisor-proposeNewRestaurant"
              label="Propose New Restaurant"
            />
            <NavItem to="/cfo-createRestaurant" label="Create Restaurant" />
            <NavItem to="/customer-viewRestaurant" label="View Restaurant" />
            <NavItem
              to="/fbSupervisor-createMenu"
              label="Create Restaurant Menu"
            />
            <NavItem
              to="/fbSupervisor-updateRestaurant"
              label="Update Restaurant"
            />
            <NavItem
              to="/fbSupervisor-deleteRestaurant"
              label="Delete Restaurant"
            />
            <NavItem
              to="/fbSupervisor-allocateChefsWaiters"
              label="Allocate Chefs and Waiters"
            />
            <NavItem to="/chef-updateOrderStatus" label="Update Order Status" />
            <NavItem
              to="/fbSupervisor-viewRestaurantsIncome"
              label="View Restaurants Income"
            />
          </NavSection>

          <NavSection title="Approve / Decline Proposals">
            <NavItem to="/cfo-viewCfoProposal" label="View CFO Proposal" />
            <NavItem to="/ceo-viewCeoProposal" label="View CEO Proposal" />
            <NavItem to="/coo-viewCooProposal" label="View COO Proposal" />
          </NavSection>

          <NavSection title="Store">
            <NavItem to="/customer-viewStore" label="Store Gallery" />
            <NavItem
              to="/retailManager-proposeNewStore"
              label="Propose New Store"
            />
            <NavItem to="/retailManager-createStore" label="Create Store" />
            <NavItem to="/retailManager-updateStore" label="Update Store" />
            <NavItem to="/retailManager-deleteStore" label="Delete Store" />
            <NavItem
              to="/retailManager-allocateSales"
              label="Allocate Store Sales"
            />
          </NavSection>

          <NavSection title="Souvenir">
            <NavItem
              to="/retailManager-updateSouvenirs"
              label="Update Souvenir"
            />
            <NavItem
              to="/retailManager-deleteSouvenirs"
              label="Delete Souvenir"
            />
            <NavItem
              to="/retailManager-addSouvenirToStore"
              label="Add Souvenir To Store"
            />
            <NavItem to="/customer-buySouvenirs" label="Buy Souvenir" />
            <NavItem to="/customer-viewSouvenirs" label="View Souvenir" />
          </NavSection>

          <NavSection title="Rides">
            <NavItem
              to="/rideManager-assignRideStaff"
              label="Assign Ride Staff"
            />
            <NavItem to="/customer-viewRides" label="View Rides" />
            <NavItem to="/coo-createRide" label="Create Ride" />
            <NavItem to="/coo-deleteRide" label="Delete Ride" />
            <NavItem to="/rideManager-updateRide" label="Update Ride" />
            <NavItem
              to="/rideManager-proposeNewRide"
              label="Propose New Ride"
            />
            <NavItem
              to="/rideManager-ProposeRideDeletion"
              label="Propose Delete Ride"
            />
            <NavItem
              to="/customer-chatCustomerService"
              label="Chat Customer Service"
            />
            <NavItem
              to="/maintenanceStaff-submitMaintenanceReport"
              label="Submit Maintenance Report"
            />
            <NavItem
              to="/maintenanceManager-updateMaintenanceReport"
              label="Update Maintenance Report"
            />
          </NavSection>

          <NavSection title="Lost And Found Item">
            <NavItem
              to="/lostAndFound-addLostAndFoundItem"
              label="Add Lost And Found Item"
            />
            <NavItem
              to="/lostAndFound-updateLostAndFoundItemStatus"
              label="Update Lost And Found Item Status"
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
