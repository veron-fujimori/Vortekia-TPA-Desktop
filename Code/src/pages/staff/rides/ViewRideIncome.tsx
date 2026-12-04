import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface RideIncome {
  ride_id: number;
  ride_name: string;
  daily_income: number;
  total_rides: number;
}

export default function ViewRideIncome() {
  const [rideIncomes, setRideIncomes] = useState<RideIncome[]>([]);

  useEffect(() => {
    const fetchRideIncomes = async () => {
      try {
        const incomes = await invoke<RideIncome[]>("get_daily_ride_income");
        console.log("Received ride incomes:", incomes);
        setRideIncomes(incomes);
      } catch (error) {
        console.error("Error fetching ride incomes:", error);
      }
    };

    fetchRideIncomes();
  }, []);

  const totalDailyIncome = rideIncomes.reduce(
    (sum, ride) => sum + ride.daily_income,
    0
  );
  const totalRides = rideIncomes.reduce(
    (sum, ride) => sum + ride.total_rides,
    0
  );

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-sm font-medium text-gray-500">
            Total Daily Income
          </h3>
          <p className="text-2xl font-bold">${totalDailyIncome.toFixed(2)}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-sm font-medium text-gray-500">Total Rides</h3>
          <p className="text-2xl font-bold">{totalRides}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold">Ride Income Details</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ride ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ride Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Daily Income
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Rides
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {rideIncomes.map((ride) => (
                <tr key={ride.ride_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    RD-{ride.ride_id.toString().padStart(3, "0")}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {ride.ride_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    ${ride.daily_income.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {ride.total_rides}
                  </td>
                </tr>
              ))}
              {rideIncomes.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-4 text-center text-gray-500"
                  >
                    No income data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
