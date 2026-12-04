import {
  useState,
  useEffect,
  type FormEvent,
  useCallback,
  useMemo,
} from "react";
import { invoke } from "@tauri-apps/api/core";
import { useNavigate } from "react-router-dom";

interface RestaurantProposal {
  restaurant_proposal_id: number;
  restaurant_proposal_name: string;
  ceo_decision: string;
  cfo_decision: string;
  restaurant_proposal_photo: number[];
  restaurant_proposal_photo_type: string;
}

interface StoreProposal {
  store_proposal_id: number;
  store_proposal_name: string;
  ceo_decision: string;
  store_proposal_photo: number[];
  store_proposal_item_details: string;
  store_proposal_purpose: string;
}

type ProposalType = "restaurant" | "store";
type NotificationType = "success" | "error" | "warning" | null;

export default function CeoCombinedProposalView() {
  const [activeTab, setActiveTab] = useState<ProposalType>("restaurant");
  const [restaurantProposals, setRestaurantProposals] = useState<
    RestaurantProposal[]
  >([]);
  const [storeProposals, setStoreProposals] = useState<StoreProposal[]>([]);
  const [selectedRestaurantProposalId, setSelectedRestaurantProposalId] =
    useState<number | null>(null);
  const [selectedStoreProposalId, setSelectedStoreProposalId] = useState<
    number | null
  >(null);
  const [decision, setDecision] = useState<string>("Approve");
  const [notification, setNotification] = useState<{
    type: NotificationType;
    message: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [imageLoading, setImageLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  const selectedRestaurant = useMemo(
    () =>
      restaurantProposals.find(
        (p) => p.restaurant_proposal_id === selectedRestaurantProposalId
      ) || null,
    [restaurantProposals, selectedRestaurantProposalId]
  );

  const selectedStore = useMemo(
    () =>
      storeProposals.find(
        (p) => p.store_proposal_id === selectedStoreProposalId
      ) || null,
    [storeProposals, selectedStoreProposalId]
  );

  const fetchProposals = useCallback(async () => {
    setIsLoading(true);
    try {
      const restaurantResult = await invoke("get_all_restaurant_proposals");
      setRestaurantProposals(restaurantResult as RestaurantProposal[]);
    } catch (error) {
      console.error("Error fetching restaurant proposals:", error);
      setNotification({
        type: "error",
        message: "Failed to load restaurant proposals.",
      });
    }
    try {
      const storeResult = await invoke("get_all_store_proposals");
      setStoreProposals(storeResult as StoreProposal[]);
    } catch (error) {
      console.error("Error fetching store proposals:", error);
      setNotification({
        type: "error",
        message: "Failed to load store proposals.",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProposals();
  }, [fetchProposals]);

  const createImageUrl = useCallback(
    (data: number[], mimeType: string): string | null => {
      if (!data || data.length === 0) return null;
      setImageLoading(true);
      const uint8Array = new Uint8Array(data);
      const blob = new Blob([uint8Array], { type: mimeType });
      return URL.createObjectURL(blob);
    },
    []
  );

  const restaurantImageUrl = useMemo(() => {
    if (
      selectedRestaurant &&
      selectedRestaurant.restaurant_proposal_photo.length > 0
    ) {
      return createImageUrl(
        selectedRestaurant.restaurant_proposal_photo,
        selectedRestaurant.restaurant_proposal_photo_type || "image/jpeg"
      );
    }
    return null;
  }, [selectedRestaurant, createImageUrl]);

  const storeImageUrl = useMemo(() => {
    if (selectedStore && selectedStore.store_proposal_photo.length > 0) {
      return createImageUrl(selectedStore.store_proposal_photo, "image/jpeg");
    }
    return null;
  }, [selectedStore, createImageUrl]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (activeTab === "restaurant") {
        if (!selectedRestaurant) {
          setNotification({
            type: "warning",
            message: "Please select a restaurant proposal.",
          });
          setIsSubmitting(false);
          return;
        }
        await invoke("update_ceo_decision", {
          proposalId: selectedRestaurant.restaurant_proposal_id,
          newDecision: decision,
        });
        setRestaurantProposals(
          restaurantProposals.map((p) =>
            p.restaurant_proposal_id ===
            selectedRestaurant.restaurant_proposal_id
              ? { ...p, ceo_decision: decision }
              : p
          )
        );
        setNotification({
          type: "success",
          message: "Restaurant proposal updated successfully!",
        });
      } else {
        if (!selectedStore) {
          setNotification({
            type: "warning",
            message: "Please select a store proposal.",
          });
          setIsSubmitting(false);
          return;
        }
        await invoke("update_ceo_decision_store", {
          proposalId: selectedStore.store_proposal_id,
          newDecision: decision,
        });
        setStoreProposals(
          storeProposals.map((p) =>
            p.store_proposal_id === selectedStore.store_proposal_id
              ? { ...p, ceo_decision: decision }
              : p
          )
        );
        setNotification({
          type: "success",
          message: "Store proposal updated successfully!",
        });

        // Add navigation for approved store proposals
        if (decision === "Approve") {
          navigate("/retailManager-createStore");
        }
      }
    } catch (error) {
      console.error("Error updating decision:", error);
      setNotification({
        type: "error",
        message: "Failed to update decision. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setNotification(null), 5000);
    }
  };

  const handleRefresh = async () => {
    await fetchProposals();
    setNotification({
      type: "success",
      message: "Proposals refreshed successfully!",
    });
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header with animated gradient */}
        <div className="relative overflow-hidden bg-white rounded-2xl shadow-xl mb-8">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 opacity-90"></div>
          <div className="absolute inset-0 bg-[url('/placeholder.svg')] mix-blend-overlay opacity-10"></div>

          <div className="relative p-8 md:p-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="mb-6 md:mb-0">
                <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-2 tracking-tight">
                  Executive Dashboard
                </h1>
                <p className="text-blue-100 text-lg max-w-2xl">
                  Review and approve proposals across all business units
                </p>
              </div>

              <button
                onClick={handleRefresh}
                className="flex items-center justify-center px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-all duration-200 backdrop-blur-sm"
              >
                <svg
                  className="w-4 h-4 mr-2"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M4 4V9H4.58152M19.9381 11C19.446 7.05369 16.0796 4 12 4C8.64262 4 5.76829 6.06817 4.58152 9M4.58152 9H9M20 20V15H19.4185M19.4185 15C18.2317 17.9318 15.3574 20 12 20C7.92038 20 4.55399 16.9463 4.06189 13M19.4185 15H15"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Refresh Data
              </button>
            </div>

            {/* Tab Navigation */}
            <div className="flex mt-8 space-x-1 bg-white/20 p-1 rounded-xl backdrop-blur-sm">
              <button
                onClick={() => {
                  setActiveTab("restaurant");
                  setDecision("Approve");
                  setSelectedStoreProposalId(null);
                }}
                className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all duration-200 ${
                  activeTab === "restaurant"
                    ? "bg-white text-blue-700 shadow-md"
                    : "text-white hover:bg-white/10"
                }`}
              >
                <div className="flex items-center justify-center">
                  <svg
                    className="w-5 h-5 mr-2"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M12 18H12.01M7 21H17C18.1046 21 19 20.1046 19 19V5C19 3.89543 18.1046 3 17 3H7C5.89543 3 5 3.89543 5 5V19C5 20.1046 5.89543 21 7 21ZM16 11H8M16 7H8M16 15H8"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                  Restaurant Proposals
                </div>
              </button>
              <button
                onClick={() => {
                  setActiveTab("store");
                  setDecision("Approve");
                  setSelectedRestaurantProposalId(null);
                }}
                className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all duration-200 ${
                  activeTab === "store"
                    ? "bg-white text-purple-700 shadow-md"
                    : "text-white hover:bg-white/10"
                }`}
              >
                <div className="flex items-center justify-center">
                  <svg
                    className="w-5 h-5 mr-2"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M3 9H21M7 3V5M17 3V5M6 12H10V16H6V12ZM6.2 21H17.8C18.9201 21 19.4802 21 19.908 20.782C20.2843 20.5903 20.5903 20.2843 20.782 19.908C21 19.4802 21 18.9201 21 17.8V8.2C21 7.07989 21 6.51984 20.782 6.09202C20.5903 5.71569 20.2843 5.40973 19.908 5.21799C19.4802 5 18.9201 5 17.8 5H6.2C5.0799 5 4.51984 5 4.09202 5.21799C3.71569 5.40973 3.40973 5.71569 3.21799 6.09202C3 6.51984 3 7.07989 3 8.2V17.8C3 18.9201 3 19.4802 3.21799 19.908C3.40973 20.2843 3.71569 20.5903 4.09202 20.782C4.51984 21 5.07989 21 6.2 21Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                  Store Proposals
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Notification */}
        {notification && (
          <div
            className={`mb-6 p-4 rounded-xl shadow-lg border transition-all duration-300 transform animate-fadeIn ${
              notification.type === "success"
                ? "bg-green-50 border-green-500 text-green-700"
                : notification.type === "error"
                ? "bg-red-50 border-red-500 text-red-700"
                : "bg-yellow-50 border-yellow-500 text-yellow-700"
            }`}
          >
            <div className="flex items-center">
              {notification.type === "success" && (
                <svg
                  className="w-5 h-5 mr-3"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
              {notification.type === "error" && (
                <svg
                  className="w-5 h-5 mr-3"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12 8V12M12 16H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              )}
              {notification.type === "warning" && (
                <svg
                  className="w-5 h-5 mr-3"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12 9V13M12 17H12.01M3.98069 15.0177C2.99602 13.1023 2.99602 10.8977 3.98069 8.98229L7.12833 3.34191C8.15342 1.35719 10.4689 0.197647 12.7312 0.500835C14.9935 0.804024 16.9337 2.53359 17.6607 4.85431L19.9819 12.0177C20.9666 14.8723 19.4919 17.9551 16.7555 19.1629L16.1543 19.4403C13.0437 20.8345 9.35627 19.5398 7.69294 16.5941L3.98069 15.0177Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              )}
              <span className="font-medium">{notification.message}</span>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Proposal Selection Panel */}
          <div className="lg:col-span-1">
            <div
              className={`bg-white rounded-2xl shadow-lg overflow-hidden transition-all duration-300 ${
                isLoading ? "opacity-75" : "opacity-100"
              }`}
            >
              <div
                className={`p-6 border-b ${
                  activeTab === "restaurant"
                    ? "border-blue-100"
                    : "border-purple-100"
                }`}
              >
                <h2
                  className={`text-xl font-bold ${
                    activeTab === "restaurant"
                      ? "text-blue-800"
                      : "text-purple-800"
                  }`}
                >
                  {activeTab === "restaurant"
                    ? "Restaurant Proposals"
                    : "Store Proposals"}
                </h2>
                <p className="text-gray-500 text-sm mt-1">
                  Select a proposal to review
                </p>
              </div>

              {isLoading ? (
                <div className="p-8 flex justify-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                </div>
              ) : (
                <div className="p-4">
                  {activeTab === "restaurant" && (
                    <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                      {restaurantProposals.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          No restaurant proposals available
                        </div>
                      ) : (
                        restaurantProposals.map((proposal) => (
                          <div
                            key={proposal.restaurant_proposal_id}
                            onClick={() =>
                              setSelectedRestaurantProposalId(
                                proposal.restaurant_proposal_id
                              )
                            }
                            className={`p-4 rounded-xl cursor-pointer transition-all duration-200 ${
                              selectedRestaurantProposalId ===
                              proposal.restaurant_proposal_id
                                ? "bg-blue-50 border-2 border-blue-200"
                                : "bg-gray-50 hover:bg-blue-50/50 border-2 border-transparent"
                            }`}
                          >
                            <div className="flex justify-between items-center">
                              <h3 className="font-medium text-gray-900 truncate max-w-[180px]">
                                {proposal.restaurant_proposal_name}
                              </h3>
                              <span
                                className={`text-xs px-2 py-1 rounded-full ${
                                  proposal.ceo_decision === "Approve"
                                    ? "bg-green-100 text-green-800"
                                    : proposal.ceo_decision === "Decline"
                                    ? "bg-red-100 text-red-800"
                                    : "bg-gray-100 text-gray-800"
                                }`}
                              >
                                {proposal.ceo_decision || "Pending"}
                              </span>
                            </div>
                            <div className="mt-2 flex justify-between text-xs text-gray-500">
                              <span>
                                ID: #{proposal.restaurant_proposal_id}
                              </span>
                              <span
                                className={`${
                                  proposal.cfo_decision === "Approve"
                                    ? "text-green-600"
                                    : proposal.cfo_decision === "Decline"
                                    ? "text-red-600"
                                    : "text-gray-500"
                                }`}
                              >
                                CFO: {proposal.cfo_decision || "Pending"}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {activeTab === "store" && (
                    <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                      {storeProposals.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          No store proposals available
                        </div>
                      ) : (
                        storeProposals.map((proposal) => (
                          <div
                            key={proposal.store_proposal_id}
                            onClick={() =>
                              setSelectedStoreProposalId(
                                proposal.store_proposal_id
                              )
                            }
                            className={`p-4 rounded-xl cursor-pointer transition-all duration-200 ${
                              selectedStoreProposalId ===
                              proposal.store_proposal_id
                                ? "bg-purple-50 border-2 border-purple-200"
                                : "bg-gray-50 hover:bg-purple-50/50 border-2 border-transparent"
                            }`}
                          >
                            <div className="flex justify-between items-center">
                              <h3 className="font-medium text-gray-900 truncate max-w-[180px]">
                                {proposal.store_proposal_name}
                              </h3>
                              <span
                                className={`text-xs px-2 py-1 rounded-full ${
                                  proposal.ceo_decision === "Approve"
                                    ? "bg-green-100 text-green-800"
                                    : proposal.ceo_decision === "Decline"
                                    ? "bg-red-100 text-red-800"
                                    : "bg-gray-100 text-gray-800"
                                }`}
                              >
                                {proposal.ceo_decision || "Pending"}
                              </span>
                            </div>
                            <div className="mt-2 text-xs text-gray-500">
                              <span>ID: #{proposal.store_proposal_id}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Proposal Details and Decision Panel */}
          <div className="lg:col-span-2">
            {selectedRestaurant || selectedStore ? (
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <div
                  className={`p-6 border-b ${
                    activeTab === "restaurant"
                      ? "border-blue-100"
                      : "border-purple-100"
                  }`}
                >
                  <h2
                    className={`text-xl font-bold ${
                      activeTab === "restaurant"
                        ? "text-blue-800"
                        : "text-purple-800"
                    }`}
                  >
                    Proposal Details
                  </h2>
                </div>

                <div className="p-6">
                  {/* Restaurant Proposal Details */}
                  {activeTab === "restaurant" && selectedRestaurant && (
                    <div className="space-y-6">
                      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                        <h3 className="text-2xl font-bold text-gray-900">
                          {selectedRestaurant.restaurant_proposal_name}
                        </h3>
                        <div className="flex space-x-2">
                          <div className="flex items-center px-3 py-1 rounded-lg bg-gray-100">
                            <span className="text-sm text-gray-500 mr-2">
                              ID:
                            </span>
                            <span className="text-sm font-medium">
                              #{selectedRestaurant.restaurant_proposal_id}
                            </span>
                          </div>
                          <div
                            className={`flex items-center px-3 py-1 rounded-lg ${
                              selectedRestaurant.cfo_decision === "Approve"
                                ? "bg-green-100"
                                : selectedRestaurant.cfo_decision === "Decline"
                                ? "bg-red-100"
                                : "bg-gray-100"
                            }`}
                          >
                            <span className="text-sm text-gray-500 mr-2">
                              CFO:
                            </span>
                            <span
                              className={`text-sm font-medium ${
                                selectedRestaurant.cfo_decision === "Approve"
                                  ? "text-green-700"
                                  : selectedRestaurant.cfo_decision ===
                                    "Decline"
                                  ? "text-red-700"
                                  : "text-gray-700"
                              }`}
                            >
                              {selectedRestaurant.cfo_decision || "Pending"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Restaurant Image */}
                      {restaurantImageUrl ? (
                        <div className="relative rounded-xl overflow-hidden bg-gray-100 h-[300px]">
                          <img
                            src={restaurantImageUrl || "/placeholder.svg"}
                            alt={selectedRestaurant.restaurant_proposal_name}
                            className="w-full h-full object-cover"
                            onLoad={() => setImageLoading(false)}
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src =
                                "/placeholder.svg?height=300&width=600";
                              setImageLoading(false);
                            }}
                          />
                          {imageLoading && (
                            <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="rounded-xl bg-gray-100 h-[300px] flex items-center justify-center">
                          <div className="text-gray-400 flex flex-col items-center">
                            <svg
                              className="w-16 h-16 mb-2"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M4 16L8.58579 11.4142C9.36683 10.6332 10.6332 10.6332 11.4142 11.4142L16 16M14 14L15.5858 12.4142C16.3668 11.6332 17.6332 11.6332 18.4142 12.4142L20 14M14 8H14.01M6 20H18C19.1046 20 20 19.1046 20 18V6C20 4.89543 19.1046 4 18 4H6C4.89543 4 4 4.89543 4 6V18C4 19.1046 4.89543 20 6 20Z"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <span>No image available</span>
                          </div>
                        </div>
                      )}

                      {/* Current Status */}
                      <div className="bg-gray-50 p-4 rounded-xl">
                        <h4 className="text-sm font-medium text-gray-500 mb-2">
                          Current CEO Decision
                        </h4>
                        <div
                          className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium ${
                            selectedRestaurant.ceo_decision === "Approve"
                              ? "bg-green-100 text-green-800"
                              : selectedRestaurant.ceo_decision === "Decline"
                              ? "bg-red-100 text-red-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {selectedRestaurant.ceo_decision || "No decision yet"}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Store Proposal Details */}
                  {activeTab === "store" && selectedStore && (
                    <div className="space-y-6">
                      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                        <h3 className="text-2xl font-bold text-gray-900">
                          {selectedStore.store_proposal_name}
                        </h3>
                        <div className="flex items-center px-3 py-1 rounded-lg bg-gray-100">
                          <span className="text-sm text-gray-500 mr-2">
                            ID:
                          </span>
                          <span className="text-sm font-medium">
                            #{selectedStore.store_proposal_id}
                          </span>
                        </div>
                      </div>

                      {/* Store Image */}
                      {storeImageUrl ? (
                        <div className="relative rounded-xl overflow-hidden bg-gray-100 h-[300px]">
                          <img
                            src={storeImageUrl || "/placeholder.svg"}
                            alt={selectedStore.store_proposal_name}
                            className="w-full h-full object-cover"
                            onLoad={() => setImageLoading(false)}
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src =
                                "/placeholder.svg?height=300&width=600";
                              setImageLoading(false);
                            }}
                          />
                          {imageLoading && (
                            <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="rounded-xl bg-gray-100 h-[300px] flex items-center justify-center">
                          <div className="text-gray-400 flex flex-col items-center">
                            <svg
                              className="w-16 h-16 mb-2"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M4 16L8.58579 11.4142C9.36683 10.6332 10.6332 10.6332 11.4142 11.4142L16 16M14 14L15.5858 12.4142C16.3668 11.6332 17.6332 11.6332 18.4142 12.4142L20 14M14 8H14.01M6 20H18C19.1046 20 20 19.1046 20 18V6C20 4.89543 19.1046 4 18 4H6C4.89543 4 4 4.89543 4 6V18C4 19.1046 4.89543 20 6 20Z"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <span>No image available</span>
                          </div>
                        </div>
                      )}

                      {/* Store Details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-gray-50 p-4 rounded-xl">
                          <h4 className="text-sm font-medium text-gray-500 mb-2">
                            Item Details
                          </h4>
                          <p className="text-gray-800">
                            {selectedStore.store_proposal_item_details}
                          </p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-xl">
                          <h4 className="text-sm font-medium text-gray-500 mb-2">
                            Purpose
                          </h4>
                          <p className="text-gray-800">
                            {selectedStore.store_proposal_purpose}
                          </p>
                        </div>
                      </div>

                      {/* Current Status */}
                      <div className="bg-gray-50 p-4 rounded-xl">
                        <h4 className="text-sm font-medium text-gray-500 mb-2">
                          Current CEO Decision
                        </h4>
                        <div
                          className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium ${
                            selectedStore.ceo_decision === "Approve"
                              ? "bg-green-100 text-green-800"
                              : selectedStore.ceo_decision === "Decline"
                              ? "bg-red-100 text-red-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {selectedStore.ceo_decision || "No decision yet"}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Decision Form */}
                  <form
                    onSubmit={handleSubmit}
                    className="mt-8 pt-6 border-t border-gray-100"
                  >
                    <h3 className="text-lg font-bold text-gray-900 mb-4">
                      Make Your Decision
                    </h3>

                    <div className="flex space-x-4 mb-6">
                      <div
                        onClick={() => setDecision("Approve")}
                        className={`flex-1 flex items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                          decision === "Approve"
                            ? "border-green-500 bg-green-50"
                            : "border-gray-200 hover:border-green-300 hover:bg-green-50"
                        }`}
                      >
                        <div className="flex items-center">
                          <div
                            className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center ${
                              decision === "Approve"
                                ? "border-green-500"
                                : "border-gray-300"
                            }`}
                          >
                            {decision === "Approve" && (
                              <div className="w-3 h-3 rounded-full bg-green-500"></div>
                            )}
                          </div>
                          <span
                            className={`font-medium ${
                              decision === "Approve"
                                ? "text-green-700"
                                : "text-gray-700"
                            }`}
                          >
                            Approve
                          </span>
                        </div>
                      </div>

                      <div
                        onClick={() => setDecision("Decline")}
                        className={`flex-1 flex items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                          decision === "Decline"
                            ? "border-red-500 bg-red-50"
                            : "border-gray-200 hover:border-red-300 hover:bg-red-50"
                        }`}
                      >
                        <div className="flex items-center">
                          <div
                            className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center ${
                              decision === "Decline"
                                ? "border-red-500"
                                : "border-gray-300"
                            }`}
                          >
                            {decision === "Decline" && (
                              <div className="w-3 h-3 rounded-full bg-red-500"></div>
                            )}
                          </div>
                          <span
                            className={`font-medium ${
                              decision === "Decline"
                                ? "text-red-700"
                                : "text-gray-700"
                            }`}
                          >
                            Decline
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`w-full py-3 px-4 rounded-xl text-white font-medium transition-all duration-200 ${
                        activeTab === "restaurant"
                          ? isSubmitting
                            ? "bg-blue-400 cursor-not-allowed"
                            : "bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg"
                          : isSubmitting
                          ? "bg-purple-400 cursor-not-allowed"
                          : "bg-purple-600 hover:bg-purple-700 shadow-md hover:shadow-lg"
                      }`}
                    >
                      {isSubmitting ? (
                        <div className="flex items-center justify-center">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                          Processing...
                        </div>
                      ) : (
                        "Submit Decision"
                      )}
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-lg p-12 flex flex-col items-center justify-center min-h-[400px]">
                <div className="text-gray-400 mb-4">
                  <svg
                    className="w-20 h-20"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M9 12H15M9 16H15M17 21H7C5.89543 21 5 20.1046 5 19V5C5 3.89543 5.89543 3 7 3H12.5858C12.851 3 13.1054 3.10536 13.2929 3.29289L18.7071 8.70711C18.8946 8.89464 19 9.149 19 9.41421V19C19 20.1046 18.1046 21 17 21Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  No Proposal Selected
                </h3>
                <p className="text-gray-500 text-center max-w-md">
                  Please select a proposal from the list to review details and
                  make your decision.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Custom Scrollbar Styles */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #c5c5c5;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
