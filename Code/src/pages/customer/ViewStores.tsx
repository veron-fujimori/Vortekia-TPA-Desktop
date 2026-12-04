import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Store {
  store_id: number;
  store_name: string;
  store_photo: number[];
  store_location: string;
  store_opening_time: string;
  store_closing_time: string;
  sales_id?: number | null;
}

export default function StoreUI() {
  const [stores, setStores] = useState<Store[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [openFilter, setOpenFilter] = useState("All");
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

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

  const getImageUrl = (photoData: number[]): string => {
    return URL.createObjectURL(
      new Blob([new Uint8Array(photoData)], { type: "image/*" })
    );
  };

  const getStoreStatus = (store: Store) => {
    const nowMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
    const [openHour, openMinute] = store.store_opening_time
      .split(":")
      .map(Number);
    const [closeHour, closeMinute] = store.store_closing_time
      .split(":")
      .map(Number);
    const withinHours =
      nowMinutes >= openHour * 60 + openMinute &&
      nowMinutes < closeHour * 60 + closeMinute;
    return withinHours && store.sales_id ? "Open" : "Closed";
  };

  const filteredStores = stores.filter((store) => {
    const matchesSearch =
      store.store_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.store_location.toLowerCase().includes(searchTerm.toLowerCase());
    return (
      matchesSearch &&
      (openFilter === "All" || openFilter === getStoreStatus(store))
    );
  });

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <h1 className="text-4xl font-bold text-center mb-8">Store Gallery</h1>
      <div className="flex flex-col md:flex-row gap-4 justify-between mb-6">
        <input
          type="text"
          placeholder="Search stores..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="p-3 border rounded-lg w-full md:w-1/3"
        />
        <select
          value={openFilter}
          onChange={(e) => setOpenFilter(e.target.value)}
          className="p-3 border rounded-lg w-full md:w-1/3"
        >
          <option value="All">All Status</option>
          <option value="Open">Open</option>
          <option value="Closed">Closed</option>
        </select>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredStores.length > 0 ? (
          filteredStores.map((store) => (
            <div
              key={store.store_id}
              className="border rounded-lg shadow-lg p-6 cursor-pointer"
            >
              <img
                src={getImageUrl(store.store_photo)}
                alt={store.store_name}
                className="w-full h-56 object-cover rounded mb-4"
              />
              <h2 className="text-2xl font-bold mb-2">{store.store_name}</h2>
              <p className="mb-1">
                <strong>Location:</strong> {store.store_location}
              </p>
              <p className="mb-1">
                <strong>Status:</strong> {getStoreStatus(store)}
              </p>
            </div>
          ))
        ) : (
          <div className="col-span-2 text-center text-gray-500">
            No stores available.
          </div>
        )}
      </div>
    </div>
  );
}
