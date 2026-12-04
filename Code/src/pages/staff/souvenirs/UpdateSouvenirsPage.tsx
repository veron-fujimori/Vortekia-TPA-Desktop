import { useState, useEffect, ChangeEvent, FormEvent } from "react";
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

export default function UpdateSouvenirs() {
  const [souvenirs, setSouvenirs] = useState<Souvenir[]>([]);
  const [selectedSouvenir, setSelectedSouvenir] = useState<Souvenir | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [error, setError] = useState("");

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

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (!selectedSouvenir) return;

    const { name, value } = e.target;
    setSelectedSouvenir((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        [name]: name === "souvenir_price" ? parseFloat(value) : value,
      };
    });
  };

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedSouvenir) return;

    setLoading(true);
    setError("");
    setUpdateSuccess(false);

    try {
      const updatedSouvenir = await invoke<Souvenir>("update_souvenir", {
        souvenirId: selectedSouvenir.souvenir_id,
        newDescription: selectedSouvenir.souvenir_description,
        newPrice: selectedSouvenir.souvenir_price,
      });

      setSouvenirs((prev) =>
        prev.map((s) =>
          s.souvenir_id === updatedSouvenir.souvenir_id ? updatedSouvenir : s
        )
      );
      setSelectedSouvenir(updatedSouvenir);
      setUpdateSuccess(true);

      setTimeout(() => {
        setUpdateSuccess(false);
      }, 3000);
    } catch (error) {
      console.error("Update failed:", error);
      setError(`Update failed: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="bg-white shadow-lg p-6 rounded-lg">
        <h2 className="text-2xl font-semibold mb-6 text-center">
          Update Souvenir
        </h2>

        {updateSuccess && (
          <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4 rounded">
            <p>Souvenir updated successfully!</p>
          </div>
        )}

        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 rounded">
            <p>{error}</p>
          </div>
        )}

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
                } else {
                  setSelectedSouvenir(null);
                }
              }}
              className="w-full p-2 border rounded-md mb-6"
              value={selectedSouvenir?.souvenir_id || ""}
            >
              <option value="">Select a souvenir to update</option>
              {souvenirs.map((souvenir) => (
                <option key={souvenir.souvenir_id} value={souvenir.souvenir_id}>
                  {souvenir.souvenir_name} - ${souvenir.souvenir_price}
                </option>
              ))}
            </select>

            {selectedSouvenir && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

                <form onSubmit={handleUpdate} className="space-y-4">
                  <div>
                    <label className="block font-medium mb-1">
                      Description
                    </label>
                    <textarea
                      name="souvenir_description"
                      value={selectedSouvenir.souvenir_description}
                      onChange={handleChange}
                      className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      rows={4}
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-medium mb-1">Price ($)</label>
                    <input
                      type="number"
                      name="souvenir_price"
                      value={selectedSouvenir.souvenir_price}
                      onChange={handleChange}
                      className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      min="0.01"
                      step="0.01"
                      required
                    />
                  </div>

                  <div className="pt-4">
                    <button
                      type="submit"
                      className={`w-full p-3 rounded-md text-white font-medium ${
                        loading
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-blue-500 hover:bg-blue-600 transition-colors"
                      }`}
                      disabled={loading}
                    >
                      {loading ? "Updating..." : "Update Souvenir"}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
