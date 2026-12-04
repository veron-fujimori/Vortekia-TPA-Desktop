"use client";

import { useState, useEffect, type ChangeEvent, type FormEvent } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Store {
  store_id: number;
  store_name: string;
}

export default function AddSouvenir() {
  const [stores, setStores] = useState<Store[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState<number | null>(null);
  const [souvenirName, setSouvenirName] = useState("");
  const [souvenirDescription, setSouvenirDescription] = useState("");
  const [souvenirPrice, setSouvenirPrice] = useState(0);
  const [souvenirStock, setSouvenirStock] = useState(0);
  const [souvenirPhoto, setSouvenirPhoto] = useState<Uint8Array | null>(null);
  const [souvenirPhotoType, setSouvenirPhotoType] = useState<string>("");
  const [photoPreview, setPhotoPreview] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    async function fetchStores() {
      try {
        const result = await invoke<Store[]>("get_all_stores");
        setStores(result);
      } catch (error) {
        console.error("Error fetching stores:", error);
        setMessage({ type: "error", text: "Failed to load stores." });
      }
    }
    fetchStores();
  }, []);

  const handleStoreChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setSelectedStoreId(Number(e.target.value));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (result && typeof result !== "string") {
        setSouvenirPhoto(new Uint8Array(result));
        setSouvenirPhotoType(file.type);
        setPhotoPreview(URL.createObjectURL(file));
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (selectedStoreId === null) {
      setMessage({ type: "error", text: "Please select a store." });
      return;
    }
    if (!souvenirPhoto) {
      setMessage({ type: "error", text: "Please select a souvenir photo." });
      return;
    }

    setIsSubmitting(true);
    try {
      await invoke("add_souvenir_to_store", {
        storeId: selectedStoreId,
        souvenirName: souvenirName,
        souvenirDescription: souvenirDescription,
        souvenirPhoto: Array.from(souvenirPhoto),
        souvenirPhotoType: souvenirPhotoType,
        souvenirPrice: souvenirPrice,
        souvenirStock: souvenirStock,
      });
      setMessage({ type: "success", text: "Souvenir added successfully!" });
      setSouvenirName("");
      setSouvenirDescription("");
      setSouvenirPrice(0);
      setSouvenirStock(0);
      setSouvenirPhoto(null);
      setSouvenirPhotoType("");
      setPhotoPreview("");
    } catch (error) {
      console.error("Error adding souvenir:", error);
      setMessage({ type: "error", text: "Failed to add souvenir." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="bg-indigo-600 py-6 px-6">
          <h2 className="text-xl font-semibold text-white">Add New Souvenir</h2>
          <p className="text-indigo-100 text-sm mt-1">
            Create a new souvenir item for your store
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Store Selection */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Select Store
            </label>
            <div className="relative">
              <select
                value={selectedStoreId || ""}
                onChange={handleStoreChange}
                required
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm appearance-none bg-white"
              >
                <option value="" disabled>
                  -- Select a store --
                </option>
                {stores.map((store) => (
                  <option key={store.store_id} value={store.store_id}>
                    {store.store_name}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                <svg
                  className="h-4 w-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Two column layout for smaller inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Souvenir Name */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Souvenir Name
              </label>
              <input
                type="text"
                value={souvenirName}
                onChange={(e) => setSouvenirName(e.target.value)}
                required
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            {/* Souvenir Price */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Price
              </label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 sm:text-sm">$</span>
                </div>
                <input
                  type="number"
                  value={souvenirPrice}
                  onChange={(e) => setSouvenirPrice(Number(e.target.value))}
                  step="0.01"
                  min="0"
                  required
                  className="block w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Souvenir Description */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              value={souvenirDescription}
              onChange={(e) => setSouvenirDescription(e.target.value)}
              required
              rows={3}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
            />
          </div>

          {/* Stock */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Stock Quantity
            </label>
            <input
              type="number"
              value={souvenirStock}
              onChange={(e) => setSouvenirStock(Number(e.target.value))}
              min="0"
              required
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          {/* Photo Upload */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Souvenir Photo
            </label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg">
              <div className="space-y-1 text-center">
                {photoPreview ? (
                  <div className="flex flex-col items-center">
                    <img
                      src={photoPreview || "/placeholder.svg"}
                      alt="Photo Preview"
                      className="h-40 object-contain mb-3 rounded"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setSouvenirPhoto(null);
                        setSouvenirPhotoType("");
                        setPhotoPreview("");
                      }}
                      className="text-sm text-red-600 hover:text-red-800"
                    >
                      Remove photo
                    </button>
                  </div>
                ) : (
                  <>
                    <svg
                      className="mx-auto h-12 w-12 text-gray-400"
                      stroke="currentColor"
                      fill="none"
                      viewBox="0 0 48 48"
                      aria-hidden="true"
                    >
                      <path
                        d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <div className="flex text-sm text-gray-600">
                      <label
                        htmlFor="file-upload"
                        className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
                      >
                        <span>Upload a file</span>
                        <input
                          id="file-upload"
                          name="file-upload"
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          required={!souvenirPhoto}
                          className="sr-only"
                        />
                      </label>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500">
                      PNG, JPG, GIF up to 10MB
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Message Display */}
          {message && (
            <div
              className={`p-3 rounded-lg ${
                message.type === "success"
                  ? "bg-green-50 text-green-800"
                  : "bg-red-50 text-red-800"
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center px-4 py-3 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200 ease-in-out disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Adding Souvenir...
              </>
            ) : (
              "Add Souvenir"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
