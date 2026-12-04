"use client";

import { useState, useEffect, type ChangeEvent, type FormEvent } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Proposal {
  restaurant_proposal_id: number;
  restaurant_proposal_name: string;
  ceo_decision: string;
  cfo_decision: string;
  restaurant_proposal_photo: number[];
  restaurant_proposal_photo_type: string;
}

export default function CfoProposalView() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(
    null
  );
  const [decision, setDecision] = useState<string>("Approve");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [notification, setNotification] = useState<{
    type: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    async function fetchProposals() {
      setIsLoading(true);
      try {
        const result = await invoke("get_all_restaurant_proposals");
        setProposals(result as Proposal[]);
      } catch (error) {
        console.error("Error fetching proposals:", error);
        setNotification({
          type: "error",
          message: "Failed to load proposals. Please try again.",
        });
      } finally {
        setIsLoading(false);
      }
    }
    fetchProposals();
  }, []);

  const handleSelect = (e: ChangeEvent<HTMLSelectElement>) => {
    const id = Number(e.target.value);
    const proposal =
      proposals.find((p) => p.restaurant_proposal_id === id) || null;
    setSelectedProposal(proposal);
  };

  const handleDecisionChange = (value: string) => {
    setDecision(value);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedProposal) {
      setNotification({
        type: "warning",
        message: "Please select a proposal first.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await invoke("update_cfo_decision", {
        proposalId: selectedProposal.restaurant_proposal_id,
        newDecision: decision,
      });
      setNotification({
        type: "success",
        message: "CFO decision updated successfully!",
      });

      setProposals(
        proposals.map((p) =>
          p.restaurant_proposal_id === selectedProposal.restaurant_proposal_id
            ? { ...p, cfo_decision: decision }
            : p
        )
      );
    } catch (error) {
      console.error("Error updating CFO decision:", error);
      setNotification({
        type: "error",
        message: "Failed to update decision. Please try again.",
      });
    } finally {
      setIsSubmitting(false);

      setTimeout(() => {
        setNotification(null);
      }, 5000);
    }
  };

  let restaurantImageUrl: string | null = null;
  if (
    selectedProposal &&
    selectedProposal.restaurant_proposal_photo &&
    selectedProposal.restaurant_proposal_photo.length > 0
  ) {
    const uint8Array = new Uint8Array(
      selectedProposal.restaurant_proposal_photo
    );
    const blob = new Blob([uint8Array], {
      type: selectedProposal.restaurant_proposal_photo_type,
    });
    restaurantImageUrl = URL.createObjectURL(blob);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      {/* Header */}
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-xl p-8 mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            CFO Dashboard
          </h1>
          <p className="text-gray-600">
            Review and manage restaurant proposals
          </p>
        </div>

        {/* Notification */}
        {notification && (
          <div
            className={`mb-6 p-4 rounded-lg shadow-md transition-all duration-300 ${
              notification.type === "success"
                ? "bg-green-50 border-l-4 border-green-500 text-green-700"
                : notification.type === "error"
                ? "bg-red-50 border-l-4 border-red-500 text-red-700"
                : "bg-yellow-50 border-l-4 border-yellow-500 text-yellow-700"
            }`}
          >
            {notification.message}
          </div>
        )}

        {/* Main Content */}
        <div className="bg-white rounded-xl shadow-xl overflow-hidden">
          {/* Proposal Selection */}
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Select Restaurant Proposal
            </h2>

            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
              </div>
            ) : (
              <div className="relative">
                <select
                  onChange={handleSelect}
                  required
                  className="block w-full pl-4 pr-10 py-3 text-base border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-lg shadow-sm appearance-none bg-white"
                >
                  <option value="">-- Select a proposal --</option>
                  {proposals.map((p) => (
                    <option
                      key={p.restaurant_proposal_id}
                      value={p.restaurant_proposal_id}
                      className="py-2"
                    >
                      #{p.restaurant_proposal_id} - {p.restaurant_proposal_name}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                  <svg
                    className="h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
            )}
          </div>

          {/* Selected Proposal Details */}
          {selectedProposal && (
            <form onSubmit={handleSubmit} className="p-6">
              <div className="bg-gray-50 rounded-lg p-6 mb-6 border border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Proposal Details
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Proposal ID</p>
                    <p className="text-lg font-medium">
                      #{selectedProposal.restaurant_proposal_id}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">
                      Restaurant Name
                    </p>
                    <p className="text-lg font-medium">
                      {selectedProposal.restaurant_proposal_name}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">CEO Decision</p>
                    <div
                      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                        selectedProposal.ceo_decision === "Approve"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {selectedProposal.ceo_decision}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">
                      Current CFO Decision
                    </p>
                    <div
                      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                        selectedProposal.cfo_decision === "Approve"
                          ? "bg-green-100 text-green-800"
                          : selectedProposal.cfo_decision === "Decline"
                          ? "bg-red-100 text-red-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {selectedProposal.cfo_decision || "Pending"}
                    </div>
                  </div>
                  {restaurantImageUrl && (
                    <div>
                      <p className="text-sm text-gray-500 mb-1">
                        Prototype Design Image
                      </p>
                      <img
                        src={restaurantImageUrl}
                        alt="Ride Prototype Design"
                        className="rounded-md shadow-md max-h-64 object-contain"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="mb-8">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Your Decision
                </h3>

                <div className="flex space-x-4">
                  <div
                    onClick={() => handleDecisionChange("Approve")}
                    className={`flex-1 flex items-center justify-center p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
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
                    onClick={() => handleDecisionChange("Decline")}
                    className={`flex-1 flex items-center justify-center p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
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
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`px-6 py-3 rounded-lg text-white font-medium transition-all duration-200 ${
                    isSubmitting
                      ? "bg-blue-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg"
                  }`}
                >
                  {isSubmitting ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Updating...
                    </div>
                  ) : (
                    "Submit Decision"
                  )}
                </button>
              </div>
            </form> 
          )}

          {!isLoading && !selectedProposal && (
            <div className="p-12 text-center">
              <div className="text-gray-400 mb-4">
                <svg
                  className="mx-auto h-12 w-12"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No Proposal Selected
              </h3>
              <p className="text-gray-500">
                Please select a proposal from the dropdown above to review and
                make a decision.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
