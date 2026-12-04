import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Restaurant {
  restaurant_id: number;
  restaurant_name: string;
  restaurant_description: string;
  restaurant_photo: number[];
  restaurant_photo_type: string;
  restaurant_location: string;
  restaurant_opening_time: string;
  restaurant_closing_time: string;
  restaurant_cuisine_type: string;
  restaurant_status: string;
  chef_id: number | null;
  waiter_id: number | null;
}

interface Staff {
  staff_id: number;
  staff_name: string;
  role: string;
}

export default function AllocateStaff() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [availableChefs, setAvailableChefs] = useState<Staff[]>([]);
  const [availableWaiters, setAvailableWaiters] = useState<Staff[]>([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<
    number | null
  >(null);
  const [selectedChefId, setSelectedChefId] = useState<string | null>(null);
  const [selectedWaiterId, setSelectedWaiterId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRestaurants() {
      try {
        const result = await invoke<Restaurant[]>("get_all_restaurants");
        setRestaurants(result);
      } catch (error) {
        console.error("Failed to fetch restaurants:", error);
      }
    }
    fetchRestaurants();
  }, []);

  useEffect(() => {
    async function fetchStaff() {
      try {
        const chefs = await invoke<Staff[]>("get_all_chef");
        setAvailableChefs(chefs);
        const waiters = await invoke<Staff[]>("get_all_waiter");
        setAvailableWaiters(waiters);
      } catch (error) {
        console.error("Failed to fetch staff:", error);
      }
    }
    fetchStaff();
  }, []);

  const allocateStaff = async () => {
    if (
      selectedRestaurantId === null ||
      selectedChefId === null ||
      selectedWaiterId === null
    ) {
      alert("Please select a restaurant, a chef, and a waiter.");
      return;
    }
    try {
      await invoke("allocate_staff", {
        restaurantId: selectedRestaurantId,
        chefId: selectedChefId,
        waiterId: selectedWaiterId,
      });
      alert("Staff allocated successfully!");
    } catch (error) {
      console.error("Allocation failed:", error);
      alert("Allocation failed!");
    }
  };

  return (
    <div className="max-w-xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold text-center mb-6">
        Allocate Chefs and Waiters
      </h1>
      <div className="space-y-4">
        <div>
          <label className="block font-medium mb-1">Select Restaurant:</label>
          <select
            className="w-full p-2 border rounded"
            onChange={(e) => setSelectedRestaurantId(Number(e.target.value))}
            defaultValue=""
          >
            <option value="" disabled>
              -- Select a Restaurant --
            </option>
            {restaurants.map((r) => (
              <option key={r.restaurant_id} value={r.restaurant_id}>
                {r.restaurant_name} (Status: {r.restaurant_status})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-medium mb-1">Select Chef:</label>
          <select
            className="w-full p-2 border rounded"
            onChange={(e) => setSelectedChefId(e.target.value)}
            defaultValue=""
          >
            <option value="" disabled>
              -- Select a Chef --
            </option>
            {availableChefs.map((chef) => (
              <option key={chef.staff_id} value={chef.staff_id}>
                {chef.staff_name} {" - "} {chef.role}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-medium mb-1">Select Waiter:</label>
          <select
            className="w-full p-2 border rounded"
            onChange={(e) => setSelectedWaiterId(e.target.value)}
            defaultValue=""
          >
            <option value="" disabled>
              -- Select a Waiter --
            </option>
            {availableWaiters.map((waiter) => (
              <option key={waiter.staff_id} value={waiter.staff_id}>
                {waiter.staff_name}
                {" - "} {waiter.role}
              </option>
            ))}
          </select>
        </div>
        <div className="flex justify-center">
          <button
            onClick={allocateStaff}
            className="px-8 py-3 bg-green-500 text-white rounded shadow hover:bg-green-600 transition"
          >
            Allocate Staff
          </button>
        </div>
      </div>
    </div>
  );
}
