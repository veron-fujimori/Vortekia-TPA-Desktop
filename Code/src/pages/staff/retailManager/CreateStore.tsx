import { useState, useRef, ChangeEvent, FormEvent } from "react";
import { invoke } from "@tauri-apps/api/core";

interface StoreFormData {
  storeName: string;
  souvenirDetails: string;
  storePhoto: Uint8Array;
  storePhotoType: string;
  storeLocation: string;
  storeOpeningTime: string;
  storeClosingTime: string;
}

export default function CreateStore() {
  const [formData, setFormData] = useState<StoreFormData>({
    storeName: "",
    souvenirDetails: "",
    storePhoto: new Uint8Array(),
    storePhotoType: "",
    storeLocation: "",
    storeOpeningTime: "",
    storeClosingTime: "",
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
          storePhoto: new Uint8Array(result),
          storePhotoType: file.type,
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
        storeName: formData.storeName,
        souvenirDetails: formData.souvenirDetails,
        storePhoto: Array.from(formData.storePhoto),
        storePhotoType: formData.storePhotoType,
        storeLocation: formData.storeLocation,
        storeOpeningTime: formData.storeOpeningTime,
        storeClosingTime: formData.storeClosingTime,
        storeStatus: "Closed", 
        salesId: null, 
      };

      await invoke("create_store", { ...submittedData });

      setFormData({
        storeName: "",
        souvenirDetails: "",
        storePhoto: new Uint8Array(),
        storePhotoType: "",
        storeLocation: "",
        storeOpeningTime: "",
        storeClosingTime: "",
      });
      setPhotoPreview("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      alert("Store created successfully!");
    } catch (error) {
      console.error("Error:", error);
      alert("Submission failed!");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg p-6">
        <h1 className="text-3xl font-bold text-gray-800 text-center mb-6">
          Create Store
        </h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Name
            </label>
            <input
              type="text"
              name="storeName"
              value={formData.storeName}
              onChange={handleChange}
              placeholder="Enter store name"
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 focus:ring-red-500 focus:border-red-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Souvenir Details
            </label>
            <textarea
              name="souvenirDetails"
              value={formData.souvenirDetails}
              onChange={handleChange}
              placeholder="Enter souvenir details"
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
              name="storeLocation"
              value={formData.storeLocation}
              onChange={handleChange}
              placeholder="Enter store location"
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
                name="storeOpeningTime"
                value={formData.storeOpeningTime}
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
                name="storeClosingTime"
                value={formData.storeClosingTime}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border border-gray-300 p-2 focus:ring-red-500 focus:border-red-500"
                required
              />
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
              alt="Store Preview"
              className="w-full rounded-md shadow-md"
            />
          </div>
        )}
      </div>
    </div>
  );
}
