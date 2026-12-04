import { useState, useRef, ChangeEvent, FormEvent } from "react";
import { invoke } from "@tauri-apps/api/core";

interface StoreProposalFormData {
  storeProposalName: string;
  storeProposalItemDetails: string;
  storeProposalPhoto: Uint8Array;
  storeProposalPhotoType: string;
  storeProposalPurpose: string;
}

export default function ProposeNewStore() {
  const [formData, setFormData] = useState<StoreProposalFormData>({
    storeProposalName: "",
    storeProposalItemDetails: "",
    storeProposalPhoto: new Uint8Array(),
    storeProposalPhotoType: "",
    storeProposalPurpose: "New Store",
  });

  const [photoPreview, setPhotoPreview] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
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
          storeProposalPhoto: new Uint8Array(result),
          storeProposalPhotoType: file.type,
        }));
        setPhotoPreview(URL.createObjectURL(file));
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const submittedData = {
        storeProposalName: formData.storeProposalName,
        storeProposalItemDetails: formData.storeProposalItemDetails,
        storeProposalPhoto: Array.from(formData.storeProposalPhoto),
        storeProposalPhotoType: formData.storeProposalPhotoType,
        storeProposalPurpose: formData.storeProposalPurpose,
      };
      await invoke("create_store_proposal", { ...submittedData });
      setFormData({
        storeProposalName: "",
        storeProposalItemDetails: "",
        storeProposalPhoto: new Uint8Array(),
        storeProposalPhotoType: "",
        storeProposalPurpose: "",
      });
      setPhotoPreview("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      alert("Store proposal submitted successfully!");
    } catch (error) {
      console.error("Error:", error);
      alert("Error: " + error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white shadow-xl rounded-xl w-full max-w-2xl overflow-hidden">
        <div className="p-8">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">
            Propose New Store
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Store Name
              </label>
              <input
                type="text"
                name="storeProposalName"
                value={formData.storeProposalName}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Item Details
              </label>
              <textarea
                name="storeProposalItemDetails"
                value={formData.storeProposalItemDetails}
                onChange={handleChange}
                rows={3}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Photo
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="mt-1 block w-full text-sm text-gray-500 file:py-2 file:px-4 file:border file:rounded-md file:border-gray-300 file:text-sm file:font-semibold"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
            >
              Submit Proposal
            </button>
          </form>
          {photoPreview && (
            <div className="mt-4">
              <img
                src={photoPreview}
                alt="Store Preview"
                className="rounded-md shadow-md max-h-64 object-contain"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
