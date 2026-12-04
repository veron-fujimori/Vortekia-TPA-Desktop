import React from "react";
import ReactDOM from "react-dom/client";
import "./styles/global.css";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import ProposeNewRestaurant from "./pages/staff/propose/ProposeRestaurantProposal";
import ViewSouvenirs from "./pages/customer/ViewSouvenirs";
import UpdateSouvenirs from "./pages/staff/souvenirs/UpdateSouvenirsPage";
import DeleteSouvenirs from "./pages/staff/souvenirs/DeleteSouvenirsPage";
import BuySouvenirs from "./pages/customer/BuySouvenirs";
import CreateRestaurant from "./pages/staff/F&BSupervisor/CreateRestaurant";
import CreateMenu from "./pages/staff/F&BSupervisor/CreateMenusPage";
import RestaurantUI from "./pages/customer/ViewRestaurants";
import UpdateRestaurant from "./pages/staff/F&BSupervisor/UpdateRestaurant";
import DeleteRestaurant from "./pages/staff/F&BSupervisor/DeleteRestaurant";
import AllocateStaff from "./pages/staff/F&BSupervisor/AllocateChefsWaiters";
import ViewRestaurantsIncome from "./pages/staff/F&BSupervisor/ViewRestaurantsIncome";
import CreateRide from "./pages/staff/coo/CreateRide";
import DeleteRide from "./pages/staff/coo/DeleteRide";
import UpdateRide from "./pages/staff/rideManager/UpdateRide";
import ViewRides from "./pages/customer/ViewRides";
import AssignRideStaff from "./pages/staff/rideManager/AssignRideStaff";
import CreateStaff from "./pages/staff/coo/CreateStaff";
import ProposeNewStore from "./pages/staff/retailManager/ProposeStoreProposal";
import ProposeNewRide from "./pages/staff/rideManager/ProposeRideProposal";
import AddLostFoundItem from "./pages/staff/lostAndFound/AddLostAndFoundItem";
import UpdateLostFoundItemStatus from "./pages/staff/lostAndFound/UpdateLostAndFoundItemStatus";
import CfoProposalView from "./pages/staff/cfo/ViewCfoProposal";
import CeoProposalView from "./pages/staff/ceo/ViewCeoProposal";
import Home from "./pages/login/HomeLogin";
import StaffLogin from "./pages/login/StaffLogin";
import CustomerLogin from "./pages/login/CustomerLogin";
import CreateCustomer from "./pages/staff/customerService/CreateCustomer";
import CustomerProfile from "./pages/customer/ViewCustomerBalance";
import { UserProvider } from "./pages/login/UserContext";
import AutoLogout from "./components/AutoLogout";
import CreateStore from "./pages/staff/retailManager/CreateStore";
import UpdateStore from "./pages/staff/retailManager/UpdateStore";
import DeleteStore from "./pages/staff/retailManager/DeleteStore";
import AddSouvenir from "./pages/staff/retailManager/AddSouvenirToStore";
import StoreUI from "./pages/customer/ViewStores";
import AssignStoreSales from "./pages/staff/retailManager/AllocateSales";
import UpdateOrderStatus from "./pages/staff/chef/UpdateOrderStatus";
import SubmitMaintenanceReport from "./pages/staff/maintenanceStaff/SubmitMaintenanceReport";
import UpdateMaintenanceReport from "./pages/staff/maintenanceManager/UpdateMaintenanceReport";
import ViewChatAll from "./pages/staff/ViewChatAll";
import ViewContactLostAndFound from "./pages/staff/customerService/ViewContactLostAndFound copy";
import ViewLostAndFoundContactCS from "./pages/staff/lostAndFound/ViewLostAndFoundContactCS";
import DynamicNavbar from "./components/navbar/DynamicNavbar";
import PrivateChatCustomer from "./pages/chat/ViewPrivateChatCustomer";
import PrivateChatCS from "./pages/chat/ViewPrivateChatCS";
import CareAndMaintenanceOA from "./pages/chat/ViewCareAndMaintenanceOA";
import PrivateChatToCNMOA from "./pages/chat/ViewPrivateChatToCNMOA";
import ViewGroupChatAll from "./pages/chat/group/ViewGrupChatAll";
import ViewDivisionGroupChat from "./pages/chat/group/ViewDivisionGroupChat";
import Developert from "./components/Developert";
import CooNewRideProposalView from "./pages/staff/coo/ViewCooProposal";
import ProposeRideDeletion from "./pages/staff/rideManager/ProposeDeleteRide";
import ViewCooRideDeletionProposal from "./pages/staff/coo/ViewCooRideDeletionProposal";
import ViewAssignedChefRestaurant from "./pages/staff/chef/ViewAssignedChefRestaurant";
import ViewAssignedWaiterRestaurant from "./pages/staff/waiter/ViewAssignedWaiterRestaurant";
import ViewAssignedSalesStore from "./pages/staff/sales/ViewAssignedSalesStore";
import ViewOperationalDivision from "./pages/staff/ceo/ViewOperationalOversight";
import ViewOperationalOversight from "./pages/staff/ceo/ViewOperationalOversight";
import ViewAllRestaurantCustomerUI from "./pages/customer/customer-ui/ViewAllRestaurantCustomerUI";
import ViewAllRidesCustomerUI from "./pages/customer/customer-ui/ViewAllRidesCustomerUI";
import ViewAllStoreCustomerUI from "./pages/customer/customer-ui/ViewAllStoreCustomerUI";
import ViewLoginSpecificApp from "./pages/customer/customer-ui/ViewLoginSpecificApp";
import ViewStoreDailyIncome from "./pages/staff/retailManager/ViewStoreDailyIncome";
import ViewSalesAssignedStoreIncome from "./pages/staff/sales/ViewSalesAssignedStoreIncome";
import ViewFinancialReports from "./pages/staff/cfo/ViewFinancialReports";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <UserProvider>
      <BrowserRouter>
        <AutoLogout />
        <DynamicNavbar />
        <Routes>
          // Root
          <Route path="/" element={<Navigate to="/login" />} />
          // Login
          <Route path="/login" element={<Home />} />
          // Create
          <Route
            path="/customerService-createCustomer"
            element={<CreateCustomer />}
          />
          <Route path="/coo-createStaff" element={<CreateStaff />} />
          // Login
          <Route path="/login/staff" element={<StaffLogin />} />
          <Route path="/login/customer" element={<CustomerLogin />} />
          // Customer
          <Route
            path="/customer-viewChatCS"
            element={<PrivateChatCustomer />}
          />
          <Route
            path="/customerService-viewChatCustomer"
            element={<PrivateChatCS />}
          />
          <Route
            path="/careAndMaintenance-OA"
            element={<CareAndMaintenanceOA />}
          />
          <Route path="/contactCnmOa" element={<PrivateChatToCNMOA />} />
          <Route path="/customer/:customerDetail" element={<RestaurantUI />} />
          <Route
            path="/customerService-viewContactLostAndFound"
            element={<ViewContactLostAndFound />}
          />
          <Route
            path="/lostAndFound-addLostAndFoundItem"
            element={<AddLostFoundItem />}
          />
          <Route
            path="/lostAndFound-updateLostAndFoundItemStatus"
            element={<UpdateLostFoundItemStatus />}
          />
          <Route
            path="/lostAndFound-ViewLostAndFoundContactCS"
            element={<ViewLostAndFoundContactCS />}
          />
          <Route path="/all-viewChatAll" element={<ViewChatAll />} />
          {/* <Route path="/" element={<RestaurantList />} /> */}
          {/* <Route path="/" element={<Navigate to="/customer-viewSouvenirs" />} /> */}
          // Souvenirs
          <Route path="/customer-viewSouvenirs" element={<ViewSouvenirs />} />
          <Route path="/customer-buySouvenirs" element={<BuySouvenirs />} />
          <Route
            path="/retailManager-updateSouvenirs"
            element={<UpdateSouvenirs />}
          />
          <Route
            path="/retailManager-deleteSouvenirs"
            element={<DeleteSouvenirs />}
          />
          <Route path="/customer-viewStore" element={<StoreUI />} />
          <Route
            path="/retailManager-allocateSales"
            element={<AssignStoreSales />}
          />
          // Restaurant
          <Route path="/cfo-createRestaurant" element={<CreateRestaurant />} />
          <Route
            path="/cfo-viewFinancialReport"
            element={<ViewFinancialReports />}
          />
          <Route path="/customer-viewRestaurant" element={<RestaurantUI />} />
          <Route
            path="/chef-updateOrderStatus"
            element={<UpdateOrderStatus />}
          />
          <Route
            path="/chef-viewAssignedChefRestaurant"
            element={<ViewAssignedChefRestaurant />}
          />
          <Route
            path="/waiter-viewAssignedWaiterRestaurant"
            element={<ViewAssignedWaiterRestaurant />}
          />
          <Route
            path="/sales-viewSalesAssignedStoreIncome"
            element={<ViewSalesAssignedStoreIncome />}
          />
          <Route
            path="/sales-viewAssignedSalesStore"
            element={<ViewAssignedSalesStore />}
          />
          <Route
            path="/fbSupervisor-proposeNewRestaurant"
            element={<ProposeNewRestaurant />}
          />
          <Route
            path="/retailManager-proposeNewStore"
            element={<ProposeNewStore />}
          />
          <Route
            path="/rideManager-proposeNewRide"
            element={<ProposeNewRide />}
          />
          <Route
            path="/rideManager-ProposeRideDeletion"
            element={<ProposeRideDeletion />}
          />
          <Route path="/fbSupervisor-createMenu" element={<CreateMenu />} />
          <Route
            path="/fbSupervisor-updateRestaurant"
            element={<UpdateRestaurant />}
          />
          <Route
            path="/fbSupervisor-deleteRestaurant"
            element={<DeleteRestaurant />}
          />
          <Route
            path="/fbSupervisor-allocateChefsWaiters"
            element={<AllocateStaff />}
          />
          <Route
            path="/fbSupervisor-viewRestaurantsIncome"
            element={<ViewRestaurantsIncome />}
          />
          <Route path="/coo-createRide" element={<CreateRide />} />
          <Route path="/coo-deleteRide" element={<DeleteRide />} />
          <Route path="/rideManager-updateRide" element={<UpdateRide />} />
          <Route
            path="/rideManager-assignRideStaff"
            element={<AssignRideStaff />}
          />
          <Route path="/customer-viewRides" element={<ViewRides />} />
          <Route path="/customer-viewProfile" element={<CustomerProfile />} />
          <Route path="/cfo-viewCfoProposal" element={<CfoProposalView />} />
          <Route path="/ceo-viewCeoProposal" element={<CeoProposalView />} />
          <Route
            path="/coo-viewNewRideProposal"
            element={<CooNewRideProposalView />}
          />
          <Route
            path="/coo-ViewCooRideDeletionProposal"
            element={<ViewCooRideDeletionProposal />}
          />
          <Route path="/retailManager-createStore" element={<CreateStore />} />
          <Route path="/retailManager-updateStore" element={<UpdateStore />} />
          <Route path="/retailManager-deleteStore" element={<DeleteStore />} />
          <Route
            path="/retailManager-addSouvenirToStore"
            element={<AddSouvenir />}
          />
          <Route
            path="/retailManager-viewStoreDailyIncome"
            element={<ViewStoreDailyIncome />}
          />
          <Route
            path="/maintenanceStaff-submitMaintenanceReport"
            element={<SubmitMaintenanceReport />}
          />
          <Route
            path="/maintenanceManager-updateMaintenanceReport"
            element={<UpdateMaintenanceReport />}
          />
          <Route
            path="/ceo-viewOperationalOversight"
            element={<ViewOperationalOversight />}
          />
          <Route
            path="/customer-viewAllRestaurantCustomerUI"
            element={<ViewAllRestaurantCustomerUI />}
          />
          <Route
            path="/customer-viewAllRideCustomerUI"
            element={<ViewAllRidesCustomerUI />}
          />
          <Route
            path="/customer-viewAllStoreCustomerUI"
            element={<ViewAllStoreCustomerUI />}
          />
          <Route
            path="/customer-viewLoginSpecificApp"
            element={<ViewLoginSpecificApp />}
          />
          // Chat
          <Route
            path="/viewDivisionGroupChat"
            element={<ViewDivisionGroupChat />}
          />
          <Route path="/viewGroupChat0" element={<ViewGroupChatAll />} />
          <Route path="/developert" element={<Developert />}></Route>
        </Routes>
      </BrowserRouter>
    </UserProvider>
  </React.StrictMode>
);
