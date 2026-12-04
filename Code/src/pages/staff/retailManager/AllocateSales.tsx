import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Store {
  store_id: number;
  store_name: string;
  store_status: string;
}

interface Staff {
  staff_id: number;
  staff_name: string;
  role: string;
}

export default function AssignStoreStaff() {
  const [stores, setStores] = useState<Store[]>([]);
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState<number | null>(null);
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStores() {
      try {
        const fetchedStores: Store[] = await invoke("get_all_stores");
        setStores(fetchedStores);
      } catch (error) {
        console.error("Failed to fetch stores:", error);
      }
    }
    fetchStores();
  }, []);

  useEffect(() => {
    async function fetchStaff() {
      try {
        const fetchedStaff: Staff[] = await invoke("get_all_sales");
        setStaffList(fetchedStaff);
      } catch (error) {
        console.error("Failed to fetch staff:", error);
      }
    }
    fetchStaff();
  }, []);

  const assignStaff = async () => {
    if (selectedStoreId === null || selectedStaffId === null) {
      alert("Please select both a store and a staff member.");
      return;
    }
    try {
      await invoke("assign_store_sales", {
        storeId: selectedStoreId,
        salesId: selectedStaffId,
      });
      alert("Staff assigned successfully!");
    } catch (error) {
      console.error("Assignment failed:", error);
      alert("Assignment failed!");
    }
  };

  return (
    <div className="max-w-md mx-auto py-8 px-4 bg-white shadow-lg rounded">
      <h1 className="text-2xl font-bold mb-4 text-center">
        Assign Store Staff
      </h1>
      <div className="mb-4">
        <label className="block font-medium mb-1">Select Store:</label>
        <select
          value={selectedStoreId ?? ""}
          onChange={(e) => setSelectedStoreId(Number(e.target.value))}
          className="w-full p-2 border rounded"
        >
          <option value="">-- Select a Store --</option>
          {stores.map((store) => (
            <option key={store.store_id} value={store.store_id}>
              {store.store_name} ({store.store_status})
            </option>
          ))}
        </select>
      </div>
      <div className="mb-4">
        <label className="block font-medium mb-1">Select Staff:</label>
        <select
          value={selectedStaffId ?? ""}
          onChange={(e) => setSelectedStaffId(e.target.value)}
          className="w-full p-2 border rounded"
        >
          <option value="">-- Select a Staff Member --</option>
          {staffList.map((staff) => (
            <option key={staff.staff_id} value={staff.staff_id}>
              {staff.staff_name} {"-"} {staff.role}
            </option>
          ))}
        </select>
      </div>
      <button
        onClick={assignStaff}
        className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition"
      >
        Assign Staff
      </button>
    </div>
  );
}
