import { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Store {
  store_id: number;
  store_name: string;
}

export default function DeleteStore() {
  const [stores, setStores] = useState<Store[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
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

  const handleChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setSelectedStoreId(Number(e.target.value));
    setMessage(null);
  };

  const handleDelete = async (e: FormEvent) => {
    e.preventDefault();
    if (selectedStoreId === null) {
      setMessage({ type: "error", text: "Please select a store to delete." });
      return;
    }

    setIsDeleting(true);
    try {
      await invoke("delete_store", { storeId: selectedStoreId });
      setMessage({ type: "success", text: "Store deleted successfully!" });

      const result = await invoke<Store[]>("get_all_stores");
      setStores(result);
      setSelectedStoreId(null);
    } catch (error) {
      console.error("Error deleting store:", error);
      setMessage({ type: "error", text: "Failed to delete store." });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="bg-indigo-600 py-6 px-6">
          <h2 className="text-xl font-semibold text-white">Delete Store</h2>
          <p className="text-indigo-100 text-sm mt-1">
            Select a store to remove from the system
          </p>
        </div>

        <form onSubmit={handleDelete} className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Select Store
            </label>
            <div className="relative">
              <select
                value={selectedStoreId || ""}
                onChange={handleChange}
                required
                className="block w-full pl-3 pr-10 py-3 text-base border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-lg shadow-sm appearance-none bg-white"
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

          <button
            type="submit"
            disabled={isDeleting || !selectedStoreId}
            className={`w-full flex items-center justify-center px-4 py-3 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white 
              ${
                !selectedStoreId
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              } 
              transition-colors duration-200 ease-in-out`}
          >
            {isDeleting ? (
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
                Processing...
              </>
            ) : (
              <>
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  ></path>
                </svg>
                Delete Store
              </>
            )}
          </button>

          <p className="text-xs text-center text-gray-500 mt-4">
            This action cannot be undone. Please be certain.
          </p>
        </form>
      </div>
    </div>
  );
}
