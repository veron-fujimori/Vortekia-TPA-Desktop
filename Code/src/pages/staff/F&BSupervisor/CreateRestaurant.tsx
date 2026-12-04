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
}

export default function CreateRestaurant() {
  const [formData, setFormData] = useState<RestaurantFormData>({
    restaurantName: "",
    restaurantDescription: "",
    restaurantPhoto: new Uint8Array(),
    restaurantPhotoType: "",
    restaurantLocation: "",
    restaurantOpeningTime: "",
    restaurantClosingTime: "",
    restaurantCuisineType: "",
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
        restaurantName: formData.restaurantName,
        restaurantDescription: formData.restaurantDescription,
        restaurantPhoto: Array.from(formData.restaurantPhoto), 
        restaurantPhotoType: formData.restaurantPhotoType,
        restaurantLocation: formData.restaurantLocation,
        restaurantOpeningTime: formData.restaurantOpeningTime,
        restaurantClosingTime: formData.restaurantClosingTime,
        restaurantCuisineType: formData.restaurantCuisineType,
        restaurantStatus: "Closed", 
      };

      await invoke("create_restaurant", { ...submittedData });

      setFormData({
        restaurantName: "",
        restaurantDescription: "",
        restaurantPhoto: new Uint8Array(),
        restaurantPhotoType: "",
        restaurantLocation: "",
        restaurantOpeningTime: "",
        restaurantClosingTime: "",
        restaurantCuisineType: "",
      });
      setPhotoPreview("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      alert("Restaurant created successfully!");
    } catch (error) {
      console.error("Error:", error);
      alert("Submission failed!");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg p-6">
        <h1 className="text-3xl font-bold text-gray-800 text-center mb-6">
          Create Restaurant
        </h1>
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
              placeholder="Enter restaurant name"
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 focus:ring-red-500 focus:border-red-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              name="restaurantDescription"
              value={formData.restaurantDescription}
              onChange={handleChange}
              placeholder="Enter restaurant description"
              rows={3}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 focus:ring-red-500 focus:border-red-500"
              required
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
              placeholder="Enter location"
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 focus:ring-red-500 focus:border-red-500"
              required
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
                className="mt-1 block w-full rounded-md border border-gray-300 p-2 focus:ring-red-500 focus:border-red-500"
                required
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
                className="mt-1 block w-full rounded-md border border-gray-300 p-2 focus:ring-red-500 focus:border-red-500"
                required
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
                placeholder="e.g. Italian, Chinese"
                className="mt-1 block w-full rounded-md border border-gray-300 p-2 focus:ring-red-500 focus:border-red-500"
                required
              />
            </div>
            {/* The restaurant status field is removed from the form */}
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
              className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-red-400 file:text-white hover:file:bg-red-500"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 mt-4 bg-red-500 text-white font-bold rounded-md shadow hover:bg-red-600 transition"
          >
            Submit
          </button>
        </form>
        {photoPreview && (
          <div className="mt-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Image Preview
            </h2>
            <img
              src={photoPreview}
              alt="Restaurant Preview"
              className="w-full rounded-md shadow-md"
            />
          </div>
        )}
      </div>
    </div>
  );
}
