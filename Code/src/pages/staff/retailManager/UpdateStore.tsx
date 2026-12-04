import { useState, useEffect, ChangeEvent, FormEvent, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Store {
  store_id: number;
  store_name: string;
  souvenir_details: string;
  store_opening_time: string;
  store_closing_time: string;
}

interface UpdateStoreFormData {
  storeId: number;
  storeName: string;
  souvenirDetails: string;
  storeOpeningTime: string;
  storeClosingTime: string;
  storePhoto?: Uint8Array;
  storePhotoType?: string;
}

export default function UpdateStoreDropdown() {
  const [stores, setStores] = useState<Store[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState<number | null>(null);
  const [formData, setFormData] = useState<UpdateStoreFormData>({
    storeId: 0,
    storeName: "",
    souvenirDetails: "",
    storeOpeningTime: "",
    storeClosingTime: "",
  });
  const [photoPreview, setPhotoPreview] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function fetchStores() {
      try {
        const result = await invoke<Store[]>("get_all_stores");
        setStores(result);
      } catch (error) {
        console.error("Error fetching stores:", error);
      }
    }
    fetchStores();
  }, []);

  useEffect(() => {
    if (selectedStoreId !== null) {
      const store = stores.find((s) => s.store_id === selectedStoreId);
      if (store) {
        setFormData({
          storeId: store.store_id,
          storeName: store.store_name,
          souvenirDetails: store.souvenir_details,
          storeOpeningTime: store.store_opening_time,
          storeClosingTime: store.store_closing_time,
        });
      }
    }
  }, [selectedStoreId, stores]);

  const handleStoreChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setSelectedStoreId(Number(e.target.value));
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (selectedStoreId === null) {
      alert("Please select a store.");
      return;
    }
    try {
      await invoke("update_store", {
        storeId: formData.storeId,
        newName: formData.storeName,
        newSouvenirDetails: formData.souvenirDetails,
        newOpeningTime: formData.storeOpeningTime,
        newClosingTime: formData.storeClosingTime,
        newPhoto: formData.storePhoto ? Array.from(formData.storePhoto) : null,
        newPhotoType: formData.storePhotoType
          ? formData.storePhotoType
          : null,
      });
      alert("Store updated successfully!");
    } catch (error) {
      console.error("Error updating store:", error);
      alert("Failed to update store.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white shadow-xl rounded-lg w-full max-w-2xl p-8">
        <h1 className="text-3xl font-bold text-center mb-6">Update Store</h1>
        <div className="mb-6">
          <label className="block text-lg font-semibold mb-2">
            Select Store
          </label>
          <select
            value={selectedStoreId !== null ? selectedStoreId.toString() : ""}
            onChange={handleStoreChange}
            className="w-full p-3 border rounded-lg"
            required
          >
            <option value="">-- Select a Store --</option>
            {stores.map((store) => (
              <option key={store.store_id} value={store.store_id}>
                {store.store_name}
              </option>
            ))}
          </select>
        </div>
        {selectedStoreId && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-lg font-semibold mb-2">
                Store Name
              </label>
              <input
                type="text"
                name="storeName"
                value={formData.storeName}
                onChange={handleChange}
                placeholder="Enter store name"
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-lg font-semibold mb-2">
                Souvenir Details
              </label>
              <textarea
                name="souvenirDetails"
                value={formData.souvenirDetails}
                onChange={handleChange}
                placeholder="Enter store description"
                rows={4}
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-lg font-semibold mb-2">
                  Opening Time
                </label>
                <input
                  type="time"
                  name="storeOpeningTime"
                  value={formData.storeOpeningTime}
                  onChange={handleChange}
                  className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-lg font-semibold mb-2">
                  Closing Time
                </label>
                <input
                  type="time"
                  name="storeClosingTime"
                  value={formData.storeClosingTime}
                  onChange={handleChange}
                  className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-lg font-semibold mb-2">
                New Store Photo (optional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                ref={fileInputRef}
                className="w-full"
              />
              {photoPreview && (
                <div className="mt-4">
                  <h2 className="text-xl font-semibold mb-2">Photo Preview</h2>
                  <img
                    src={photoPreview}
                    alt="Store Preview"
                    className="w-48 rounded shadow-md"
                  />
                </div>
              )}
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-blue-600 text-white font-bold rounded-lg shadow hover:bg-blue-700 transition"
            >
              Update Store
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
