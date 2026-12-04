import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Restaurant {
  restaurant_id: number;
  restaurant_name: string;
  restaurant_description: string;
  restaurant_photo: number[];
  restaurant_location: string;
  restaurant_opening_time: string; 
  restaurant_closing_time: string; 
  restaurant_cuisine_type: string;
  restaurant_status: string;
}

export default function DeleteRestaurant() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<
    number | null
  >(null);
  const [restaurantDetails, setRestaurantDetails] = useState<Restaurant | null>(
    null
  );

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
    if (selectedRestaurantId !== null) {
      const details =
        restaurants.find((r) => r.restaurant_id === selectedRestaurantId) ||
        null;
      setRestaurantDetails(details);
    } else {
      setRestaurantDetails(null);
    }
  }, [selectedRestaurantId, restaurants]);

  const getImageUrl = (photoData: number[]): string => {
    const uint8Array = new Uint8Array(photoData);
    const blob = new Blob([uint8Array], { type: "image/*" });
    return URL.createObjectURL(blob);
  };

  const deleteRestaurant = async () => {
    if (!restaurantDetails) {
      alert("No restaurant selected.");
      return;
    }
    try {
      await invoke("delete_restaurant", {
        restaurantId: restaurantDetails.restaurant_id,
      });
      alert("Restaurant deleted successfully!");
      const updatedRestaurants = restaurants.filter(
        (r) => r.restaurant_id !== restaurantDetails.restaurant_id
      );
      setRestaurants(updatedRestaurants);
      setSelectedRestaurantId(null);
      setRestaurantDetails(null);
    } catch (error) {
      console.error("Delete restaurant failed:", error);
      alert("Delete restaurant failed!");
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <h1 className="text-4xl font-bold text-center mb-8">Delete Restaurant</h1>
      <div className="max-w-md mx-auto mb-6">
        <select
          className="p-2 border rounded w-full"
          onChange={(e) => setSelectedRestaurantId(Number(e.target.value))}
          defaultValue=""
        >
          <option value="" disabled>
            -- Select a Restaurant to Delete --
          </option>
          {restaurants.map((r) => (
            <option key={r.restaurant_id} value={r.restaurant_id}>
              {r.restaurant_name}
            </option>
          ))}
        </select>
      </div>
      {restaurantDetails && (
        <div className="max-w-md mx-auto border rounded shadow-lg p-4">
          <img
            src={getImageUrl(restaurantDetails.restaurant_photo)}
            alt={restaurantDetails.restaurant_name}
            className="w-full h-48 object-cover rounded mb-4"
          />
          <h2 className="text-2xl font-bold mb-2">
            {restaurantDetails.restaurant_name}
          </h2>
          <p className="mb-1">
            <strong>Location:</strong> {restaurantDetails.restaurant_location}
          </p>
          <p className="mb-1">
            <strong>Cuisine:</strong>{" "}
            {restaurantDetails.restaurant_cuisine_type}
          </p>
          <p className="mb-1">
            <strong>Status:</strong> {restaurantDetails.restaurant_status}
          </p>
          <div className="mt-4 flex justify-center">
            <button
              onClick={deleteRestaurant}
              className="px-8 py-3 bg-red-500 text-white font-bold rounded shadow hover:bg-red-600 transition"
            >
              Delete Restaurant
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
