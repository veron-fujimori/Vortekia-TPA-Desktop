import { useState, useRef, ChangeEvent, FormEvent } from "react";
import { invoke } from "@tauri-apps/api/core";

interface RideFormData {
  rideProposalCostReviews: string;
  rideProposalPrototypeDesign: Uint8Array;
  rideProposalPrototypeDesignType: string;
  rideProposalPurpose: string;
}

export default function ProposeNewRide() {
  const [formData, setFormData] = useState<RideFormData>({
    rideProposalCostReviews: "",
    rideProposalPrototypeDesign: new Uint8Array(),
    rideProposalPrototypeDesignType: "",
    rideProposalPurpose: "new ride",
  });

  const [designPreview, setDesignPreview] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (result && typeof result !== "string") {
        setFormData((prev) => ({
          ...prev,
          rideProposalPrototypeDesign: new Uint8Array(result),
          rideProposalPrototypeDesignType: file.type,
        }));
        setDesignPreview(URL.createObjectURL(file));
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const submittedData = {
        ...formData,
        rideProposalPrototypeDesign: Array.from(
          formData.rideProposalPrototypeDesign
        ),
      };
      await invoke("create_ride_proposal", { ...submittedData });
      setFormData({
        rideProposalCostReviews: "",
        rideProposalPrototypeDesign: new Uint8Array(),
        rideProposalPrototypeDesignType: "",
        rideProposalPurpose: "new ride",
      });
      setDesignPreview("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      alert("Ride proposal submitted successfully!");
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
            Propose New Ride
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Cost Reviews
              </label>
              <textarea
                name="rideProposalCostReviews"
                value={formData.rideProposalCostReviews}
                onChange={handleChange}
                rows={3}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Proposal Purpose
              </label>
              <select
                name="rideProposalPurpose"
                value={formData.rideProposalPurpose}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
              >
                <option value="new ride">New Ride</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Prototype Design
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,application/pdf"
                onChange={handleFileChange}
                className="mt-1 block w-full"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-indigo-600 text-white rounded-md"
            >
              Submit Proposal
            </button>
          </form>
          {designPreview && (
            <div className="mt-4">
              <img
                src={designPreview}
                alt="Prototype Design Preview"
                className="rounded-md shadow-md max-h-64 object-contain"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
