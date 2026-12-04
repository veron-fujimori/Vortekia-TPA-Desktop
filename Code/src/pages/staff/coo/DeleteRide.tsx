import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Ride {
  ride_id: number;
  ride_name: string;
  ride_description: string;
  ride_photo: number[];
  ride_photo_type: string;
  ride_price: number;
  ride_opening_time: string;
  ride_closing_time: string;
  ride_status: string;
  ride_staff_id: number | null;
}

export default function DeleteRide() {
  const [rides, setRides] = useState<Ride[]>([]);
  const [selectedRideId, setSelectedRideId] = useState<number | null>(null);
  const [rideDetails, setRideDetails] = useState<Ride | null>(null);

  useEffect(() => {
    async function fetchRides() {
      try {
        const result = await invoke<Ride[]>("get_all_rides");
        setRides(result);
      } catch (error) {
        console.error("Failed to fetch rides:", error);
      }
    }
    fetchRides();
  }, []);

  useEffect(() => {
    if (selectedRideId !== null) {
      const ride = rides.find((r) => r.ride_id === selectedRideId) || null;
      setRideDetails(ride);
    } else {
      setRideDetails(null);
    }
  }, [selectedRideId, rides]);

  const deleteRide = async () => {
    if (!rideDetails) {
      alert("No ride selected.");
      return;
    }
    try {
      await invoke("delete_ride", { rideId: rideDetails.ride_id });
      alert("Ride deleted successfully!");
      setRides(rides.filter((r) => r.ride_id !== rideDetails.ride_id));
      setSelectedRideId(null);
      setRideDetails(null);
    } catch (error) {
      console.error("Delete ride failed:", error);
      alert("Delete ride failed!");
    }
  };

  return (
    <div className="max-w-md mx-auto py-8 px-4 bg-white shadow-lg rounded">
      <h1 className="text-2xl font-bold mb-4 text-center">Delete Ride</h1>
      <select
        className="w-full p-2 border rounded mb-4"
        onChange={(e) => setSelectedRideId(Number(e.target.value))}
        defaultValue=""
      >
        <option value="" disabled>
          -- Select a Ride --
        </option>
        {rides.map((ride) => (
          <option key={ride.ride_id} value={ride.ride_id}>
            {ride.ride_name}
          </option>
        ))}
      </select>
      {rideDetails && (
        <div className="text-center">
          <p className="mb-4">
            <strong>{rideDetails.ride_name}</strong> -{" "}
            {rideDetails.ride_description}
          </p>
          <button
            onClick={deleteRide}
            className="px-8 py-3 bg-red-500 text-white font-bold rounded shadow hover:bg-red-600 transition"
          >
            Delete Ride
          </button>
        </div>
      )}
    </div>
  );
}
