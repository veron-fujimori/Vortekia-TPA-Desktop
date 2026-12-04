import { useState, useRef, ChangeEvent, FormEvent } from "react";
import { invoke } from "@tauri-apps/api/core";

interface RestaurantFormData {
  restaurantName: string;
  restaurantDescription: string;
  restaurantPhoto: Uint8Array;
  restaurantPhotoType: string;
  restaurantLocation: string;
  restaurantOpeningTime: string;
  restaurantClosingTime: string;
  restaurantCuisineType: string;
  restaurantProposalPurpose: string;
}

export default function ProposeNewRestaurant() {
  const [formData, setFormData] = useState<RestaurantFormData>({
    restaurantName: "",
    restaurantDescription: "",
    restaurantPhoto: new Uint8Array(),
    restaurantPhotoType: "",
    restaurantLocation: "",
    restaurantOpeningTime: "",
    restaurantClosingTime: "",
    restaurantCuisineType: "",
    restaurantProposalPurpose: "new restaurant",
  });

  const [photoPreview, setPhotoPreview] = useState<string>("");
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
          restaurantPhoto: new Uint8Array(result),
          restaurantPhotoType: file.type,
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
        ...formData,
        restaurantPhoto: Array.from(formData.restaurantPhoto),
      };
      await invoke("create_restaurant_proposal", { ...submittedData });
      setFormData({
        restaurantName: "",
        restaurantDescription: "",
        restaurantPhoto: new Uint8Array(),
        restaurantPhotoType: "",
        restaurantLocation: "",
        restaurantOpeningTime: "",
        restaurantClosingTime: "",
        restaurantCuisineType: "",
        restaurantProposalPurpose: "new restaurant",
      });
      setPhotoPreview("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      alert("Proposal submitted successfully!");
    } catch (error) {
      console.error("Error:", error);
      alert("Error: " + error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white shadow-xl rounded-xl w-full max-w-4xl overflow-hidden">
        <div className="grid md:grid-cols-2">
          <div className="p-8">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">
              Propose New Restaurant
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Name
                </label>
                <input
                  type="text"
                  name="restaurantName"
                  value={formData.restaurantName}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Concept
                </label>
                <textarea
                  name="restaurantDescription"
                  value={formData.restaurantDescription}
                  onChange={handleChange}
                  rows={3}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Location
                </label>
                <input
                  type="text"
                  name="restaurantLocation"
                  value={formData.restaurantLocation}
                  onChange={handleChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Opening Time
                  </label>
                  <input
                    type="time"
                    name="restaurantOpeningTime"
                    value={formData.restaurantOpeningTime}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Closing Time
                  </label>
                  <input
                    type="time"
                    name="restaurantClosingTime"
                    value={formData.restaurantClosingTime}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Cuisine Type
                  </label>
                  <input
                    type="text"
                    name="restaurantCuisineType"
                    value={formData.restaurantCuisineType}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Proposal Purpose
                  </label>
                  <select
                    name="restaurantProposalPurpose"
                    value={formData.restaurantProposalPurpose}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                  >
                    <option value="new restaurant">New Restaurant</option>
                  </select>
                </div>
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
          </div>
          <div className="bg-gray-50 flex items-center justify-center p-8">
            {photoPreview ? (
              <img
                src={photoPreview}
                alt="Restaurant Preview"
                className="rounded-md shadow-md max-h-96 object-contain"
              />
            ) : (
              <div className="text-gray-500">Image Preview</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
