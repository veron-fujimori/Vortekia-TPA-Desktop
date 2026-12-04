import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Ride {
  ride_id: number;
  ride_name: string;
  ride_status: string;
}

interface Staff {
  staff_id: number;
  staff_name: string;
  role: string;
}

export default function AssignRideStaff() {
  const [rides, setRides] = useState<Ride[]>([]);
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [selectedRideId, setSelectedRideId] = useState<number | null>(null);
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error" | null;
  }>({
    text: "",
    type: null,
  });

  useEffect(() => {
    async function fetchRides() {
      try {
        const fetchedRides: Ride[] = await invoke("get_all_rides");
        setRides(fetchedRides);
      } catch (error) {
        console.error("Failed to fetch rides:", error);
        setMessage({
          text: "Failed to fetch rides. Please try again later.",
          type: "error",
        });
      }
    }
    fetchRides();
  }, []);

  useEffect(() => {
    async function fetchStaff() {
      try {
        const fetchedStaff: Staff[] = await invoke("get_ride_staff");
        setStaffList(fetchedStaff);
      } catch (error) {
        console.error("Failed to fetch staff:", error);
        setMessage({
          text: "Failed to fetch staff. Please try again later.",
          type: "error",
        });
      }
    }
    fetchStaff();
  }, []);

  const handleRideChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value === "") {
      setSelectedRideId(null);
    } else {
      setSelectedRideId(Number(value));
    }
  };

  const handleStaffChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value === "") {
      setSelectedStaffId(null);
    } else {
      setSelectedStaffId(value);
    }
  };

  const assignStaff = async () => {
    setMessage({ text: "", type: null });

    if (selectedRideId === null || selectedStaffId === null) {
      setMessage({
        text: "Please select both a ride and a staff member.",
        type: "error",
      });
      return;
    }

    try {
      setIsLoading(true);

      console.log("Assigning staff with:", {
        rideId: selectedRideId,
        staffId: selectedStaffId,
      });

      await invoke("assign_ride_staff", {
        rideId: selectedRideId,
        staffId: selectedStaffId,
      });

      setMessage({
        text: "Staff assigned successfully!",
        type: "success",
      });

      setSelectedRideId(null);
      setSelectedStaffId(null);

      const rideSelect = document.getElementById(
        "ride-select"
      ) as HTMLSelectElement;
      const staffSelect = document.getElementById(
        "staff-select"
      ) as HTMLSelectElement;
      if (rideSelect) rideSelect.selectedIndex = 0;
      if (staffSelect) staffSelect.selectedIndex = 0;
    } catch (error) {
      console.error("Assignment failed:", error);
      setMessage({
        text: "Assignment failed: " + String(error),
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-8 px-4 bg-white shadow-lg rounded">
      <h1 className="text-2xl font-bold mb-4 text-center">Assign Ride Staff</h1>
      {message.text && (
        <div
          className={`mb-4 p-3 rounded ${
            message.type === "success"
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="mb-4">
        <label className="block font-medium mb-1" htmlFor="ride-select">
          Select Ride:
        </label>
        <select
          id="ride-select"
          className="w-full p-2 border rounded"
          onChange={handleRideChange}
          value={selectedRideId !== null ? selectedRideId.toString() : ""}
        >
          <option value="" disabled>
            -- Select a Ride --
          </option>
          {rides.map((ride) => (
            <option key={ride.ride_id} value={ride.ride_id}>
              {ride.ride_name} ({ride.ride_status})
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <label className="block font-medium mb-1" htmlFor="staff-select">
          Select Staff:
        </label>
        <select
          id="staff-select"
          className="w-full p-2 border rounded"
          onChange={handleStaffChange}
          value={selectedStaffId !== null ? selectedStaffId.toString() : ""}
        >
          <option value="" disabled>
            -- Select a Staff Member --
          </option>
          {staffList.map((staff) => (
            <option key={staff.staff_id} value={staff.staff_id}>
              {staff.staff_id} {"-"} {staff.staff_name} {"-"} {staff.role}
            </option>
          ))}
        </select>
      </div>

      <button
        onClick={assignStaff}
        disabled={
          isLoading || selectedRideId === null || selectedStaffId === null
        }
        className={`w-full py-2 rounded transition ${
          isLoading || selectedRideId === null || selectedStaffId === null
            ? "bg-gray-400 text-gray-200 cursor-not-allowed"
            : "bg-blue-500 text-white hover:bg-blue-600"
        }`}
      >
        {isLoading ? "Assigning..." : "Assign Staff"}
      </button>
    </div>
  );
}
