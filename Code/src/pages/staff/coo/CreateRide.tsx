import { useState, ChangeEvent, FormEvent } from "react";
import { invoke } from "@tauri-apps/api/core";

export default function CreateRide() {
  const [rideName, setRideName] = useState("");
  const [rideDescription, setRideDescription] = useState("");
  const [ridePhoto, setRidePhoto] = useState<Uint8Array>(new Uint8Array());
  const [ridePhotoType, setRidePhotoType] = useState("");
  const [ridePrice, setRidePrice] = useState(0);
  const [rideOpeningTime, setRideOpeningTime] = useState("");
  const [rideClosingTime, setRideClosingTime] = useState("");
  const [rideTotalQueue] = useState(0);
  const [rideStatus] = useState("Closed");
  const [filePreview, setFilePreview] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (result && typeof result !== "string") {
        setRidePhoto(new Uint8Array(result));
        setRidePhotoType(file.type);
        setFilePreview(URL.createObjectURL(file));
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await invoke("create_ride", {
        rideName: rideName,
        rideDescription: rideDescription,
        ridePhoto: Array.from(ridePhoto),
        ridePhotoType: ridePhotoType,
        ridePrice: ridePrice,
        rideOpeningTime: rideOpeningTime,
        rideClosingTime: rideClosingTime,
        rideTotalQueue: rideTotalQueue,
        rideStatus: rideStatus,
      });
      setSuccess("Ride created successfully!");
    } catch (error) {
      console.error("Create ride failed:", error);
      setError("Create ride failed!");
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white shadow-lg rounded">
      <h1 className="text-2xl font-bold mb-4 text-center">Create New Ride</h1>
      {error && (
        <div className="bg-red-100 text-red-700 p-2 mb-4 rounded">{error}</div>
      )}
      {success && (
        <div className="bg-green-100 text-green-700 p-2 mb-4 rounded">
          {success}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1">Ride Name:</label>
          <input
            type="text"
            value={rideName}
            onChange={(e) => setRideName(e.target.value)}
            className="w-full border p-2 rounded"
            required
          />
        </div>
        <div>
          <label className="block mb-1">Description:</label>
          <textarea
            value={rideDescription}
            onChange={(e) => setRideDescription(e.target.value)}
            className="w-full border p-2 rounded"
            required
          />
        </div>
        <div>
          <label className="block mb-1">Price:</label>
          <input
            type="number"
            value={ridePrice}
            onChange={(e) => setRidePrice(Number(e.target.value))}
            className="w-full border p-2 rounded"
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block mb-1">Opening Time:</label>
            <input
              type="time"
              value={rideOpeningTime}
              onChange={(e) => setRideOpeningTime(e.target.value)}
              className="w-full border p-2 rounded"
              required
            />
          </div>
          <div>
            <label className="block mb-1">Closing Time:</label>
            <input
              type="time"
              value={rideClosingTime}
              onChange={(e) => setRideClosingTime(e.target.value)}
              className="w-full border p-2 rounded"
              required
            />
          </div>
        </div>
        <div>
          <label className="block mb-1">Ride Photo:</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="w-full"
            required
          />
          {filePreview && (
            <img
              src={filePreview}
              alt="Preview"
              className="mt-2 rounded shadow-md"
            />
          )}
        </div>
        <button
          type="submit"
          className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition"
        >
          Create Ride
        </button>
      </form>
    </div>
  );
}
