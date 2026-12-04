import React, { useEffect, useState } from "react";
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
  chef_id?: string;
  waiter_id?: string;
}

interface Staff {
  staff_id: string;
  staff_name: string;
  password: string;
  role: string;
}

const AssignedRestaurantPage: React.FC = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  const getImageUrl = (photoData: number[]): string => {
    const uint8Array = new Uint8Array(photoData);
    const blob = new Blob([uint8Array], { type: "image/*" });
    return URL.createObjectURL(blob);
  };

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const staffData = localStorage.getItem("staff");
        if (!staffData)
          throw new Error("No staff information found in local storage.");
        const staff: Staff = JSON.parse(staffData);
        if (staff.role !== "waiter")
          throw new Error(
            "Access denied: Only chefs can view assigned restaurants."
          );
        const result: Restaurant[] = await invoke(
          "get_assigned_restaurants_for_waiter",
          {
            waiterId: staff.staff_id,
          }
        );
        setRestaurants(result);
      } catch (err) {
        console.error(err);
        setError(
          err instanceof Error ? err.message : "Unknown error occurred."
        );
      } finally {
        setLoading(false);
      }
    };
    fetchRestaurants();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (restaurants.length === 0)
    return <div>No restaurants assigned to you.</div>;

  return (
    <div className="assigned-restaurants" style={{ padding: "20px" }}>
      <h1>Your Assigned Restaurants</h1>
      {restaurants.map((restaurant) => (
        <div
          key={restaurant.restaurant_id}
          style={{
            marginBottom: "20px",
            border: "1px solid #ccc",
            padding: "10px",
            borderRadius: "8px",
          }}
        >
          {restaurant.restaurant_photo &&
            restaurant.restaurant_photo.length > 0 && (
              <img
                src={getImageUrl(restaurant.restaurant_photo)}
                alt={restaurant.restaurant_name}
                style={{
                  maxWidth: "100%",
                  height: "auto",
                  marginBottom: "20px",
                }}
              />
            )}
          <p>
            <strong>Name:</strong> {restaurant.restaurant_name}
          </p>
          <p>
            <strong>Description:</strong> {restaurant.restaurant_description}
          </p>
          <p>
            <strong>Location:</strong> {restaurant.restaurant_location}
          </p>
          <p>
            <strong>Hours:</strong> {restaurant.restaurant_opening_time} -{" "}
            {restaurant.restaurant_closing_time}
          </p>
          <p>
            <strong>Cuisine:</strong> {restaurant.restaurant_cuisine_type}
          </p>
          <p>
            <strong>Status:</strong> {restaurant.restaurant_status}
          </p>
        </div>
      ))}
    </div>
  );
};

export default AssignedRestaurantPage;
