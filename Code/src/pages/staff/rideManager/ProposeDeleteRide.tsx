import { useState, useRef, ChangeEvent, FormEvent } from "react";
import { invoke } from "@tauri-apps/api/core";

interface DeleteRideData {
  rideId: string;
  deletionReason: string;
}

export default function ProposeRideDeletion() {
  const [formData, setFormData] = useState<DeleteRideData>({
    rideId: "",
    deletionReason: "",
  });

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      await invoke("create_ride_deletion_proposal", { ...formData });
      setFormData({
        rideId: "",
        deletionReason: "",
      });
      alert("Ride deletion proposal submitted successfully!");
    } catch (error) {
      console.error("Error:", error);
      alert("Error: " + error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white shadow-xl rounded-xl w-full max-w-4xl overflow-hidden">
        <div className="p-8">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">
            Propose Ride Deletion
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Ride ID
              </label>
              <input
                name="rideId"
                type="text"
                value={formData.rideId}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Reason for Deletion
              </label>
              <textarea
                name="deletionReason"
                value={formData.deletionReason}
                onChange={handleChange}
                rows={3}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-red-600 text-white rounded-md"
            >
              Submit Deletion Proposal
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
