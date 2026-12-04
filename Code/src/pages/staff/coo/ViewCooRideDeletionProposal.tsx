import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { toast } from "react-toastify";

type RideProposal = {
  id: number;
  ride_id: string;
  deletion_reason: string;
  coo_decision: string;
};

export default function RideProposalList() {
  const [proposals, setProposals] = useState<RideProposal[]>([]);

  useEffect(() => {
    fetchProposals();
  }, []);

  async function fetchProposals() {
    try {
      const data: RideProposal[] = await invoke("get_deleted_ride_proposals");
      setProposals(data);
    } catch (error) {
      toast.error("Failed to fetch proposals: " + error);
    }
  }

  async function handleDecision(
    proposalId: number,
    rideId: string,
    decision: "approved" | "declined"
  ) {
    try {
      await invoke("update_coo_status_deleted_ride", {
        proposalId: proposalId,
        newStatus: decision,
      });

      if (decision === "approved") {
        await invoke("delete_ride", { rideId: Number(rideId) });
        toast.success(`Ride ${rideId} deleted successfully.`);
      } else {
        toast.info(`Proposal ${proposalId} declined.`);
      }

      fetchProposals(); // Refresh the list
    } catch (error) {
      toast.error("Error updating status: " + error);
    }
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      {proposals.length === 0 ? (
        <p className="text-gray-500">No ride deletion proposals available.</p>
      ) : (
        proposals.map((proposal) => (
          <div
            key={proposal.id}
            className="bg-white rounded-lg shadow-md border border-gray-300 overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800">
                Ride ID: {proposal.ride_id}
              </h3>
            </div>
            <div className="px-6 py-4">
              <p className="text-sm text-gray-600 mb-2">
                <span className="font-bold">Reason:</span>{" "}
                {proposal.deletion_reason}
              </p>
              <p
                className={`text-sm font-semibold ${
                  proposal.coo_decision === "approved"
                    ? "text-green-500"
                    : proposal.coo_decision === "declined"
                    ? "text-red-500"
                    : "text-yellow-500"
                }`}
              >
                <span className="font-bold">Status:</span>{" "}
                {proposal.coo_decision}
              </p>

              {proposal.coo_decision === "pending" && (
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() =>
                      handleDecision(proposal.id, proposal.ride_id, "approved")
                    }
                    className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
                  >
                    Approve & Delete
                  </button>
                  <button
                    onClick={() =>
                      handleDecision(proposal.id, proposal.ride_id, "declined")
                    }
                    className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50"
                  >
                    Decline
                  </button>
                </div>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
