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
    <div className="border p-4 rounded shadow-md">
      {/* <DynamicNavbar currentRole={UserType.Customer} navItems={StaffNavbar} /> */}
      <img
        src={getImageUrl(ride.ride_photo)}
        alt={ride.ride_name}
        className="w-full h-40 object-cover rounded mb-2"
      />
      <p>
        <strong>Name: </strong>
        {ride.ride_name}
      </p>
      <p>
        <strong>Description: </strong>
        {ride.ride_description}
      </p>
      <p className="text-gray-800 font-bold">
        Price: ${ride.ride_price.toFixed(2)}
      </p>
      <p>
        <strong>Opening-Closing Time: </strong>
        {ride.ride_opening_time} - {ride.ride_closing_time}
      </p>
      <p className="mt-2">
        <strong>Status:</strong>{" "}
        <span
          className={`ml-0.5 px-1 py-0.5 rounded ${
            status.isOpen
              ? "bg-green-200 text-green-800"
              : "bg-red-200 text-red-800"
          }`}
        >
          {status.message}
        </span>
      </p>
      <p>
        <strong>Staff:</strong> {ride.ride_staff_id ? ride.ride_staff_id : "-"}
      </p>
      <p>
        <strong>Total Queue:</strong> {queueEntries.length}
      </p>
      <button
        onClick={() => onViewDetails(ride)}
        className="mt-2 w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition"
      >
        View Details / Join Queue
      </button>
    </div>
  );
}

function RideList({ onViewDetails }: { onViewDetails: (ride: Ride) => void }) {
  const [rides, setRides] = useState<Ride[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "open" | "closed">(
    "all"
  );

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
    const { isOpen } = getRideStatus(ride, new Date());
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "open" && isOpen) ||
      (filterStatus === "closed" && !isOpen);
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white shadow-lg rounded">
      <h1 className="text-3xl font-bold mb-4 text-center">View Rides</h1>
      <div className="flex flex-col md:flex-row gap-4 mb-4">
        <input
          type="text"
          placeholder="Search rides..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border p-2 rounded w-full md:w-1/2"
        />
        <div className="flex space-x-2">
          <button
            onClick={() => setFilterStatus("all")}
            className={`px-4 py-2 rounded ${
              filterStatus === "all" ? "bg-blue-500 text-white" : "bg-gray-200"
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilterStatus("open")}
            className={`px-4 py-2 rounded ${
              filterStatus === "open"
                ? "bg-green-500 text-white"
                : "bg-gray-200"
            }`}
          >
            Open
          </button>
          <button
            onClick={() => setFilterStatus("closed")}
            className={`px-4 py-2 rounded ${
              filterStatus === "closed"
                ? "bg-red-500 text-white"
                : "bg-gray-200"
            }`}
          >
            Closed
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRides.map((ride) => (
          <RideCard
            key={ride.ride_id}
            ride={ride}
            onViewDetails={onViewDetails}
          />
        ))}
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
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-lg rounded">
      <button onClick={onBack} className="mb-4 text-blue-500">
        Back
      </button>
      <div className="flex flex-col md:flex-row gap-4">
        <img
          src={getImageUrl(ride.ride_photo)}
          alt={ride.ride_name}
          className="w-full md:w-1/2 h-40 object-cover rounded"
        />
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{ride.ride_name}</h1>
          <p className="mt-2 text-gray-600">{ride.ride_description}</p>
          <p className="mt-2 font-bold">Price: ${ride.ride_price.toFixed(2)}</p>
          <p className="text-sm text-gray-500">
            {ride.ride_opening_time} - {ride.ride_closing_time}
          </p>
          <p className="mt-2">
            <strong>Status:</strong>{" "}
            <span
              className={`ml-1 px-2 py-1 rounded ${
                status.isOpen
                  ? "bg-green-200 text-green-800"
                  : "bg-red-200 text-red-800"
              }`}
            >
              {status.message}
            </span>
          </p>
          <div className="mt-4">
            <h2 className="text-xl font-bold">Queue</h2>
            <p>
              <strong>Total Queue:</strong>{" "}
              {loading ? "Loading..." : queueEntries.length}
            </p>
            <button
              onClick={joinQueue}
              disabled={!status.isOpen}
              className={`mt-2 w-full py-2 rounded transition ${
                !status.isOpen
                  ? "bg-gray-400 text-white cursor-not-allowed"
                  : "bg-blue-500 text-white hover:bg-blue-600"
              }`}
            >
              {status.isOpen ? "Join Queue" : status.message}
            </button>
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
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-lg rounded">
      <button onClick={onBack} className="mb-4 text-blue-500">
        Back
      </button>
      <h1 className="text-3xl font-bold mb-4">Queue Confirmation</h1>
      {loading ? (
        <p>Loading queue information...</p>
      ) : (
        <>
          <p>
            <strong>Total Queue:</strong> {queueEntries.length}
          </p>
          <p className="mt-4 text-green-600 font-bold">
            You have successfully joined the queue!
          </p>
        </>
      )}
    </div>
  );
}

export default function App() {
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
