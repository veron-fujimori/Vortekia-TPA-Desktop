import { useEffect, useState, ChangeEvent, FormEvent } from "react";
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

export default function UpdateRide() {
  const [rides, setRides] = useState<Ride[]>([]);
  const [selectedRideId, setSelectedRideId] = useState<number | null>(null);
  const [rideDetails, setRideDetails] = useState<Ride | null>(null);

  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newPrice, setNewPrice] = useState(0);
  const [newOpeningTime, setNewOpeningTime] = useState("");
  const [newClosingTime, setNewClosingTime] = useState("");
  const [newPhoto, setNewPhoto] = useState<Uint8Array>(new Uint8Array());
  const [newPhotoType, setNewPhotoType] = useState("");
  const [photoPreview, setPhotoPreview] = useState("");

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
      if (ride) {
        setNewName(ride.ride_name);
        setNewDescription(ride.ride_description);
        setNewPrice(ride.ride_price);
        setNewOpeningTime(ride.ride_opening_time);
        setNewClosingTime(ride.ride_closing_time);
        setNewPhoto(new Uint8Array(ride.ride_photo));
        setNewPhotoType(ride.ride_photo_type);
        setPhotoPreview(getImageUrl(ride.ride_photo));
      }
    }
  }, [selectedRideId, rides]);

  const getImageUrl = (photoData: number[]): string => {
    if (!photoData || photoData.length === 0) {
      return "https://via.placeholder.com/300?text=No+Image";
    }
    const uint8Array = new Uint8Array(photoData);
    const blob = new Blob([uint8Array], { type: "image/*" });
    return URL.createObjectURL(blob);
  };

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (result && typeof result !== "string") {
        setNewPhoto(new Uint8Array(result));
        setNewPhotoType(file.type);
        setPhotoPreview(URL.createObjectURL(file));
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleUpdate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!rideDetails) return;
    try {
      await invoke("update_ride", {
        rideId: rideDetails.ride_id,
        newName: newName,
        newDescription: newDescription,
        newRidePhoto: newPhoto.length > 0 ? Array.from(newPhoto) : null,
        newRidePhotoType: newPhoto.length > 0 ? newPhotoType : null,
        newPrice: newPrice,
        newOpeningTime: newOpeningTime,
        newClosingTime: newClosingTime,
        newStatus: "Closed", // Status is updated elsewhere if needed.
      });
      alert("Ride updated successfully!");
    } catch (error) {
      console.error("Update failed:", error);
      alert("Ride update failed!");
    }
  };

  return (
    <div className="max-w-md mx-auto py-8 px-4 bg-white shadow-lg rounded">
      <h1 className="text-2xl font-bold mb-4 text-center">Update Ride</h1>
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
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label>Ride Name:</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full border p-2 rounded"
              required
            />
          </div>
          <div>
            <label>Description:</label>
            <textarea
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              className="w-full border p-2 rounded"
              required
            />
          </div>
          <div>
            <label>Price:</label>
            <input
              type="number"
              value={newPrice}
              onChange={(e) => setNewPrice(Number(e.target.value))}
              className="w-full border p-2 rounded"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label>Opening Time:</label>
              <input
                type="time"
                value={newOpeningTime}
                onChange={(e) => setNewOpeningTime(e.target.value)}
                className="w-full border p-2 rounded"
                required
              />
            </div>
            <div>
              <label>Closing Time:</label>
              <input
                type="time"
                value={newClosingTime}
                onChange={(e) => setNewClosingTime(e.target.value)}
                className="w-full border p-2 rounded"
                required
              />
            </div>
          </div>
          <div>
            <label>Ride Photo:</label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="w-full"
            />
            {photoPreview && (
              <img
                src={photoPreview}
                alt="Preview"
                className="mt-2 rounded shadow-md"
              />
            )}
          </div>
          <button
            type="submit"
            className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition"
          >
            Update Ride
          </button>
        </form>
      )}
    </div>
  );
}
