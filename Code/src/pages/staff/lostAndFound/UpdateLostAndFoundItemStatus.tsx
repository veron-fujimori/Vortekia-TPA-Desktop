import { useState, useEffect, type ChangeEvent, type FormEvent } from "react";
import { invoke } from "@tauri-apps/api/core";

interface LostFoundItem {
  lost_found_item_id: number;
  name: string;
  item_type: string;
  color: string;
  last_seen_location: string;
  owner: string;
  finder: string;
  status: string;
  image: number[];
  image_type: string;
}

function getStatusColor(status: string) {
  switch (status.toLowerCase()) {
    case "missing":
      return "bg-red-100 text-red-800";
    case "found":
      return "bg-green-100 text-green-800";
    case "returned to owner":
      return "bg-blue-100 text-blue-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

export function LostFoundItemsManager() {
  const [items, setItems] = useState<LostFoundItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<LostFoundItem | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterType, setFilterType] = useState("All");
  const [isUpdating, setIsUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const [image, setImage] = useState<Uint8Array>(new Uint8Array());
  const [imageType, setImageType] = useState("");
  const [foundLocation, setFoundLocation] = useState("");
  const [finder, setFinder] = useState("");
  const [imagePreview, setImagePreview] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const itemTypes = ["All", ...new Set(items.map((item) => item.item_type))];

  useEffect(() => {
    fetchItems();
  }, []);

  async function fetchItems() {
    try {
      setLoading(true);
      const result = await invoke<LostFoundItem[]>("get_all_lost_found_items");
      setItems(result);
    } catch (error) {
      console.error("Error:", error);
      alert("Failed to load items: " + error);
    } finally {
      setLoading(false);
    }
  }

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.item_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.color.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.owner &&
        item.owner.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.finder &&
        item.finder.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatusFilter =
      filterStatus === "All" || item.status === filterStatus;
    const matchesTypeFilter =
      filterType === "All" || item.item_type === filterType;

    return matchesSearch && matchesStatusFilter && matchesTypeFilter;
  });

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (result && typeof result !== "string") {
        setImage(new Uint8Array(result));
        setImageType(file.type);
        setImagePreview(URL.createObjectURL(file));
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleShowUpdateForm = (item: LostFoundItem) => {
    setSelectedItem(item);
    setIsUpdating(true);

    if (item.status.toLowerCase() !== "found") {
      setNewStatus("Found");
    } else {
      setNewStatus("Returned to Owner");
    }

    setImage(new Uint8Array());
    setImageType("");
    setImagePreview("");
    setFoundLocation(item.last_seen_location || "");
    setFinder(item.finder || "");
  };

  const handleSubmitUpdate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!selectedItem) {
      alert("No item selected");
      setIsSubmitting(false);
      return;
    }

    if (
      newStatus.toLowerCase() === "returned to owner" &&
      selectedItem.status.toLowerCase() !== "found"
    ) {
      alert("Items can only be returned to owner after they have been found.");
      setIsSubmitting(false);
      return;
    }

    try {
      const payload = {
        lostFoundItemId: selectedItem.lost_found_item_id,
        newStatus,
        image: image.length ? Array.from(image) : null,
        imageType,
        foundLocation,
        finder,
      };

      await invoke("update_lost_found_item_status", { ...payload });
      alert("Status updated successfully!");
      setIsUpdating(false);
      setSelectedItem(null);
      fetchItems();
    } catch (error) {
      console.error("Error:", error);
      alert("Update failed: " + error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500 mx-auto mb-2"></div>
          <p>Loading items...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <h2 className="text-2xl font-bold mb-6 text-center">
        Lost & Found Items Management
      </h2>

      <div className="mb-6 bg-gray-50 p-4 rounded-lg shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <input
              type="text"
              placeholder="Search by name, type, color..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-2 border rounded focus:ring-amber-500 focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full p-2 border rounded focus:ring-amber-500 focus:border-amber-500"
            >
              <option value="All">All Statuses</option>
              <option value="Missing">Missing</option>
              <option value="Found">Found</option>
              <option value="Returned to Owner">Returned to Owner</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Item Type
            </label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full p-2 border rounded focus:ring-amber-500 focus:border-amber-500"
            >
              {itemTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={fetchItems}
              className="p-2 bg-amber-500 text-white rounded hover:bg-amber-600 transition-colors w-full sm:w-auto flex items-center justify-center gap-1"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              Refresh
            </button>
          </div>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="p-8 text-center bg-gray-50 rounded-lg border border-gray-200">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-12 w-12 mx-auto text-gray-400 mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="text-lg font-medium text-gray-700">No items found</p>
          <p className="text-gray-500">
            Try adjusting your search criteria or filters
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="w-full border-collapse">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Item
                </th>
                <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Color
                </th>
                <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredItems.map((item) => (
                <tr key={item.lost_found_item_id} className="hover:bg-gray-50">
                  <td className="p-3 whitespace-nowrap">
                    {item.lost_found_item_id}
                  </td>
                  <td className="p-3 whitespace-nowrap font-medium">
                    {item.name}
                  </td>
                  <td className="p-3 whitespace-nowrap">{item.item_type}</td>
                  <td className="p-3 whitespace-nowrap">
                    <div className="flex items-center">
                      <div
                        className="h-4 w-4 rounded-full mr-2"
                        style={{ backgroundColor: item.color.toLowerCase() }}
                      ></div>
                      {item.color}
                    </div>
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    <span
                      className={`inline-block px-2 py-1 rounded text-xs font-semibold ${getStatusColor(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="p-3 whitespace-nowrap space-x-2">
                    <button
                      onClick={() => handleShowUpdateForm(item)}
                      className="text-amber-600 hover:text-amber-800 hover:underline"
                    >
                      Update Status
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedItem && isUpdating && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-lg w-full p-6 shadow-xl">
            <div className="flex justify-between items-center mb-4 border-b pb-2">
              <h3 className="text-xl font-semibold text-gray-800">
                Update Item Status
              </h3>
              <button
                onClick={() => {
                  setIsUpdating(false);
                  setSelectedItem(null);
                }}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmitUpdate} className="space-y-4">
              <div className="p-3 bg-gray-50 rounded">
                <h4 className="font-medium mb-2">Current Item Details</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <p>
                    <span className="text-gray-500">ID:</span>{" "}
                    {selectedItem.lost_found_item_id}
                  </p>
                  <p>
                    <span className="text-gray-500">Name:</span>{" "}
                    {selectedItem.name}
                  </p>
                  <p>
                    <span className="text-gray-500">Type:</span>{" "}
                    {selectedItem.item_type}
                  </p>
                  <p>
                    <span className="text-gray-500">Color:</span>{" "}
                    {selectedItem.color}
                  </p>
                  <p className="col-span-2">
                    <span className="text-gray-500">Current Status:</span>
                    <span
                      className={`ml-1 inline-block px-2 py-0.5 rounded text-xs font-semibold ${getStatusColor(
                        selectedItem.status
                      )}`}
                    >
                      {selectedItem.status}
                    </span>
                  </p>
                </div>
              </div>

              <div>
                <label className="block mb-1 font-medium">New Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full p-2 border rounded focus:ring-amber-500 focus:border-amber-500"
                >
                  {selectedItem.status.toLowerCase() !== "found" ? (
                    <option value="Found">Found</option>
                  ) : (
                    <option value="Returned to Owner">Returned to Owner</option>
                  )}
                </select>
              </div>

              {newStatus === "Found" && (
                <>
                  <div>
                    <label className="block mb-1 font-medium">Item Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="w-full p-2 border rounded focus:ring-amber-500 focus:border-amber-500"
                    />

                    {imagePreview && (
                      <div className="mt-2 border p-2 rounded">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="h-32 object-contain mx-auto"
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block mb-1 font-medium">
                      Found Location
                    </label>
                    <input
                      type="text"
                      value={foundLocation}
                      onChange={(e) => setFoundLocation(e.target.value)}
                      className="w-full p-2 border rounded focus:ring-amber-500 focus:border-amber-500"
                      placeholder="Where was it found?"
                    />
                  </div>

                  <div>
                    <label className="block mb-1 font-medium">Finder</label>
                    <input
                      type="text"
                      value={finder}
                      onChange={(e) => setFinder(e.target.value)}
                      className="w-full p-2 border rounded focus:ring-amber-500 focus:border-amber-500"
                      placeholder="Who found the item?"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end space-x-3 pt-4 border-t mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setIsUpdating(false);
                    setSelectedItem(null);
                  }}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? "Updating..." : "Update Status"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default LostFoundItemsManager;
