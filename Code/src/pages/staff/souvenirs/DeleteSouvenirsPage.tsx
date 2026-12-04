import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
interface Souvenir {
  souvenir_id: number;
  souvenir_name: string;
  souvenir_description: string;
  souvenir_photo: number[];
  souvenir_photoType: string;
  souvenir_price: number;
  souvenir_stock: number;
}

export default function DeleteSouvenirs() {
  const [souvenirs, setSouvenirs] = useState<Souvenir[]>([]);
  const [selectedSouvenir, setSelectedSouvenir] = useState<Souvenir | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    fetchSouvenirs();
  }, []);

  const fetchSouvenirs = async () => {
    try {
      setLoading(true);
      const result = await invoke<Souvenir[]>("get_all_souvenirs");

      if (Array.isArray(result)) {
        setSouvenirs(result);
      } else {
        console.error("Unexpected result format:", result);
        setError("Failed to load souvenirs: Invalid data format");
      }
    } catch (error) {
      console.error("Failed to fetch souvenirs:", error);
      setError(`Failed to load souvenirs: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (photoData: number[]): string => {
    const uint8Array = new Uint8Array(photoData);
    const blob = new Blob([uint8Array], { type: "image/*" });
    return URL.createObjectURL(blob);
  };

  const getSpecificAnalysis = (souvenir: Souvenir): string => {
    let souvenirAnalysis = "";
    if (souvenir.souvenir_stock > 50) {
      souvenirAnalysis += "High stock suggests low demand. ";
    } else if (souvenir.souvenir_stock < 20) {
      souvenirAnalysis += "Low stock indicates high demand. ";
    } else {
      souvenirAnalysis += "Moderate stock levels observed. ";
    }
    return souvenirAnalysis;
  };

  const handleDelete = async () => {
    if (!selectedSouvenir) return;

    setLoading(true);
    setError("");
    setDeleteSuccess(false);

    try {
      await invoke("delete_souvenir", {
        souvenirId: selectedSouvenir.souvenir_id,
      });

      setSouvenirs((prev) =>
        prev.filter((s) => s.souvenir_id !== selectedSouvenir.souvenir_id)
      );

      setSelectedSouvenir(null);
      setConfirming(false);
      setDeleteSuccess(true);

      setTimeout(() => {
        setDeleteSuccess(false);
      }, 3000);
    } catch (error) {
      console.error("Delete failed:", error);
      setError(`Delete failed: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="bg-white shadow-lg p-6 rounded-lg">
        <h2 className="text-2xl font-semibold mb-6 text-center">
          Delete Souvenir
        </h2>

        {/* Success message */}
        {deleteSuccess && (
          <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4 rounded">
            <p>Souvenir deleted successfully!</p>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 rounded">
            <p>{error}</p>
          </div>
        )}

        {/* Loading state for initial load */}
        {loading && souvenirs.length === 0 ? (
          <div className="text-center py-4">Loading souvenirs...</div>
        ) : (
          <>
            <select
              onChange={(e) => {
                const id = Number(e.target.value);
                if (id) {
                  const souvenir = souvenirs.find((s) => s.souvenir_id === id);
                  setSelectedSouvenir(souvenir || null);
                  setConfirming(false);
                } else {
                  setSelectedSouvenir(null);
                }
              }}
              className="w-full p-2 border rounded-md mb-6"
              value={selectedSouvenir?.souvenir_id || ""}
              disabled={confirming}
            >
              <option value="">Select a souvenir to delete</option>
              {souvenirs.map((souvenir) => (
                <option key={souvenir.souvenir_id} value={souvenir.souvenir_id}>
                  {souvenir.souvenir_name} - ${souvenir.souvenir_price}
                </option>
              ))}
            </select>

            {selectedSouvenir && !confirming && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Souvenir preview */}
                <div className="flex flex-col items-center">
                  <img
                    src={getImageUrl(selectedSouvenir.souvenir_photo)}
                    alt={selectedSouvenir.souvenir_name}
                    className="w-full max-w-xs h-auto object-cover rounded-lg mb-4"
                  />
                  <h3 className="text-xl font-semibold">
                    {selectedSouvenir.souvenir_name}
                  </h3>
                  <p className="text-gray-600 mt-2">
                    Stock: {selectedSouvenir.souvenir_stock} units
                  </p>
                </div>

                {/* Souvenir details */}
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium mb-1">Description:</h3>
                    <p className="text-gray-700">
                      {selectedSouvenir.souvenir_description}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-medium mb-1">Price:</h3>
                    <p className="text-blue-600 font-semibold">
                      ${selectedSouvenir.souvenir_price}
                    </p>
                  </div>

                  {/* Analysis Section */}
                  <div>
                    <h3 className="font-medium mb-1">Analysis:</h3>
                    <p className="text-gray-700">
                      {getSpecificAnalysis(selectedSouvenir)}
                    </p>
                  </div>

                  <div className="pt-6">
                    <button
                      onClick={() => setConfirming(true)}
                      className="w-full p-3 rounded-md text-white font-medium bg-red-500 hover:bg-red-600 transition-colors"
                    >
                      Delete This Souvenir
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Confirmation dialog */}
            {selectedSouvenir && confirming && (
              <div className="border border-red-200 rounded-lg p-6 bg-red-50">
                <h3 className="text-xl font-semibold text-red-600 mb-4 text-center">
                  Confirm Deletion
                </h3>
                <p className="text-gray-700 mb-6 text-center">
                  Are you sure you want to delete{" "}
                  <strong>{selectedSouvenir.souvenir_name}</strong>? This action
                  cannot be undone.
                </p>
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={() => setConfirming(false)}
                    className="px-6 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-md"
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDelete}
                    className={`px-6 py-2 rounded-md text-white ${
                      loading
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-red-600 hover:bg-red-700"
                    }`}
                    disabled={loading}
                  >
                    {loading ? "Deleting..." : "Yes, Delete"}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
