"use client";

import { useState, useEffect } from "react";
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
  ride_staff_id?: number | null;
}

interface RideQueueEntry {
  id: number;
  ride_id: number;
  customer_id: number;
  queue_position: number;
  joined_at: string;
}

const getImageUrl = (photoData: number[]): string => {
  const uint8Array = new Uint8Array(photoData);
  const blob = new Blob([uint8Array], { type: "image/*" });
  return URL.createObjectURL(blob);
};

const getRideStatus = (
  ride: Ride,
  currentTime: Date
): { isOpen: boolean; message: string } => {
  const currentMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
  const [openHour, openMinute] = ride.ride_opening_time.split(":").map(Number);
  const openingMinutes = openHour * 60 + openMinute;
  const [closeHour, closeMinute] = ride.ride_closing_time
    .split(":")
    .map(Number);
  const closingMinutes = closeHour * 60 + closeMinute;
  const withinOperatingHours =
    currentMinutes >= openingMinutes && currentMinutes < closingMinutes;
  const staffAssigned = ride.ride_staff_id != null;

  if (withinOperatingHours && staffAssigned) {
    return { isOpen: true, message: "Open" };
  } else if (!withinOperatingHours && !staffAssigned) {
    return {
      isOpen: false,
      message: `Not operating hours (Opens at ${ride.ride_opening_time}) • Staff not allocated`,
    };
  } else if (!withinOperatingHours) {
    return {
      isOpen: false,
      message: `Not operating hours (Opens at ${ride.ride_opening_time})`,
    };
  } else if (!staffAssigned) {
    return { isOpen: false, message: "Staff not allocated" };
  }
  return { isOpen: false, message: "Closed" };
};

function RideCard({
  ride,
  onViewDetails,
}: {
  ride: Ride;
  onViewDetails: (ride: Ride) => void;
}) {
  const status = getRideStatus(ride, new Date());
  const [queueEntries, setQueueEntries] = useState<RideQueueEntry[]>([]);

  useEffect(() => {
    const fetchQueue = async () => {
      try {
        const entries: RideQueueEntry[] = await invoke("get_ride_queue", {
          rideId: ride.ride_id,
        });
        setQueueEntries(entries);
      } catch (error) {
        console.error(`Failed to fetch queue for ride ${ride.ride_id}:`, error);
      }
    };
    fetchQueue();
  }, [ride.ride_id]);

  return (
    <div
      className={`border rounded-lg shadow-lg p-6 cursor-pointer transition-shadow ${
        status.isOpen ? "" : "bg-gray-100"
      }`}
      onClick={() => onViewDetails(ride)}
    >
      <img
        src={getImageUrl(ride.ride_photo) || "/placeholder.svg"}
        alt={ride.ride_name}
        className="w-full h-56 object-cover rounded-lg mb-4"
      />
      <h2 className="text-2xl font-bold mb-2">{ride.ride_name}</h2>
      <p className="text-gray-600 mb-2 text-sm line-clamp-2">
        {ride.ride_description}
      </p>
      <p className="mb-1">
        <strong>Price:</strong>{" "}
        <span className="text-blue-600">${ride.ride_price.toFixed(2)}</span>
      </p>
      <p className="mb-1">
        <strong>Location:</strong> {ride.ride_opening_time} -{" "}
        {ride.ride_closing_time}
      </p>
      <p className="mb-1">
        <strong>Status:</strong>
        <span
          className={`ml-2 px-2 py-1 rounded ${
            status.isOpen
              ? "bg-green-200 text-green-800"
              : "bg-red-200 text-red-800"
          }`}
        >
          {status.message}
        </span>
      </p>
      <p className="mt-2 text-sm text-gray-600">
        <strong>Queue Size:</strong> {queueEntries.length} people waiting
      </p>
    </div>
  );
}

function RideList({ onViewDetails }: { onViewDetails: (ride: Ride) => void }) {
  const [rides, setRides] = useState<Ride[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"All" | "Open" | "Closed">(
    "All"
  );
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetchRides();
  }, []);

  const fetchRides = async () => {
    try {
      const fetchedRides: Ride[] = await invoke("get_all_rides");
      setRides(fetchedRides);
    } catch (error) {
      console.error("Failed to fetch rides:", error);
    }
  };

  const filteredRides = rides.filter((ride) => {
    const matchesSearch = ride.ride_name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const { isOpen } = getRideStatus(ride, currentTime);
    const matchesStatus =
      filterStatus === "All" ||
      (filterStatus === "Open" && isOpen) ||
      (filterStatus === "Closed" && !isOpen);
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <h1 className="text-4xl font-bold text-center mb-8">Ride Gallery</h1>
      <div className="flex flex-col md:flex-row gap-4 justify-between mb-6">
        <input
          type="text"
          placeholder="Search rides..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="p-3 border rounded-lg w-full md:w-1/3"
        />
        <select
          value={filterStatus}
          onChange={(e) =>
            setFilterStatus(e.target.value as "All" | "Open" | "Closed")
          }
          className="p-3 border rounded-lg w-full md:w-1/3"
        >
          <option value="All">All Status</option>
          <option value="Open">Open</option>
          <option value="Closed">Closed</option>
        </select>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredRides.length > 0 ? (
          filteredRides.map((ride) => (
            <RideCard
              key={ride.ride_id}
              ride={ride}
              onViewDetails={onViewDetails}
            />
          ))
        ) : (
          <div className="col-span-2 text-center text-gray-500">
            No rides available matching your criteria.
          </div>
        )}
      </div>
    </div>
  );
}

function RideDetail({
  ride,
  onJoinQueue,
  onBack,
}: {
  ride: Ride;
  onJoinQueue: () => void;
  onBack: () => void;
}) {
  const [queueEntries, setQueueEntries] = useState<RideQueueEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const status = getRideStatus(ride, new Date());

  useEffect(() => {
    fetchQueue();
  }, [ride.ride_id]);

  const fetchQueue = async () => {
    try {
      const entries: RideQueueEntry[] = await invoke("get_ride_queue", {
        rideId: ride.ride_id,
      });
      setQueueEntries(entries);
    } catch (error) {
      console.error(`Failed to fetch queue for ride ${ride.ride_id}:`, error);
    } finally {
      setLoading(false);
    }
  };

  const joinQueue = async () => {
    if (!status.isOpen) {
      alert(`Cannot join queue: ${status.message}`);
      return;
    }
    try {
      const user = localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user") as string)
        : null;
      const userId = "customer_id" in user ? user.customer_id : user.staff_id;
      await invoke("join_ride_queue", {
        rideId: ride.ride_id,
        customerId: userId,
      });
      onJoinQueue();
    } catch (error) {
      console.error("Failed to join queue:", error);
      alert("Failed to join queue.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <button
        className="mb-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
        onClick={onBack}
      >
        Back to Rides
      </button>
      <h1 className="text-4xl font-bold text-center mb-8">
        {ride.ride_name} Details
      </h1>
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="w-full md:w-1/2">
            <img
              src={getImageUrl(ride.ride_photo) || "/placeholder.svg"}
              alt={ride.ride_name}
              className="w-full h-80 object-cover rounded-lg"
            />
          </div>
          <div className="w-full md:w-1/2">
            <h2 className="text-3xl font-bold mb-4">{ride.ride_name}</h2>
            <p className="text-gray-600 mb-4">{ride.ride_description}</p>
            <div className="grid grid-cols-1 gap-3 mb-6">
              <p className="font-semibold">
                <span className="text-blue-600 text-xl">
                  ${ride.ride_price.toFixed(2)}
                </span>{" "}
                per ride
              </p>
              <p>
                <strong>Operating Hours:</strong> {ride.ride_opening_time} -{" "}
                {ride.ride_closing_time}
              </p>
              <p>
                <strong>Status:</strong>
                <span
                  className={`ml-2 px-2 py-1 rounded ${
                    status.isOpen
                      ? "bg-green-200 text-green-800"
                      : "bg-red-200 text-red-800"
                  }`}
                >
                  {status.message}
                </span>
              </p>
              <p>
                <strong>Current Queue:</strong>{" "}
                {loading
                  ? "Loading..."
                  : `${queueEntries.length} people waiting`}
              </p>
            </div>
            {/* <button
              disabled={!status.isOpen}
              onClick={joinQueue}
              className={`w-full py-3 rounded-full shadow-lg transition ${
                status.isOpen
                  ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600"
                  : "bg-gray-400 text-gray-700 cursor-not-allowed"
              }`}
            >
              {status.isOpen ? "Join Queue" : status.message}
            </button> */}
          </div>
        </div>
      </div>
    </div>
  );
}

function QueuePage({ rideId, onBack }: { rideId: number; onBack: () => void }) {
  const [queueEntries, setQueueEntries] = useState<RideQueueEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchQueue();
  }, [rideId]);

  const fetchQueue = async () => {
    try {
      const entries: RideQueueEntry[] = await invoke("get_ride_queue", {
        rideId,
      });
      setQueueEntries(entries);
    } catch (error) {
      console.error(`Failed to fetch queue for ride ${rideId}:`, error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <h1 className="text-4xl font-bold text-center mb-8">
        Queue Confirmation
      </h1>
      <div className="bg-white/90 rounded-xl shadow-2xl p-6 max-w-md mx-auto">
        <p className="text-center text-green-600 text-2xl font-bold mb-4">
          You have successfully joined the queue!
        </p>
        <p className="text-center mb-6">
          {loading
            ? "Loading queue information..."
            : `Current queue size: ${queueEntries.length} people`}
        </p>
        <div className="flex justify-center">
          <button
            className="px-8 py-3 rounded-full shadow-lg bg-blue-500 text-white hover:bg-blue-600 transition"
            onClick={onBack}
          >
            Back to Rides
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ViewAllRidesCustomerUI() {
  const [page, setPage] = useState<"list" | "detail" | "queue">("list");
  const [selectedRide, setSelectedRide] = useState<Ride | null>(null);

  const handleViewDetails = (ride: Ride) => {
    setSelectedRide(ride);
    setPage("detail");
  };

  const handleJoinQueue = () => {
    setPage("queue");
  };

  const handleBack = () => {
    setPage("list");
    setSelectedRide(null);
  };

  return (
    <div>
      {page === "list" && <RideList onViewDetails={handleViewDetails} />}
      {page === "detail" && selectedRide && (
        <RideDetail
          ride={selectedRide}
          onJoinQueue={handleJoinQueue}
          onBack={handleBack}
        />
      )}
      {page === "queue" && selectedRide && (
        <QueuePage rideId={selectedRide.ride_id} onBack={handleBack} />
      )}
    </div>
  );
}
