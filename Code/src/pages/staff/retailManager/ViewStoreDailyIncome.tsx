import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";

interface StoreIncome {
  store_id: number;
  store_name: string;
  daily_income: number;
  total_orders: number;
}

export default function ViewStoreDailyIncome() {
  const [incomeData, setIncomeData] = useState<StoreIncome[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  const fetchIncomeData = async () => {
    try {
      const data = await invoke<StoreIncome[]>("get_daily_store_income");
      setIncomeData(data);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch store income:", err);
      setError("Failed to load store income data");
    } finally {
      setIsLoading(false);
    }
  };

  // Update data and time every minute
  useEffect(() => {
    fetchIncomeData();
    const interval = setInterval(() => {
      setCurrentTime(new Date());
      fetchIncomeData();
    }, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  const totalDailyIncome = incomeData.reduce(
    (sum, store) => sum + store.daily_income,
    0
  );
  const totalOrders = incomeData.reduce(
    (sum, store) => sum + store.total_orders,
    0
  );

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-xl p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Store Daily Income Dashboard</h1>
          <div className="text-gray-600">
            Last Updated: {currentTime.toLocaleTimeString()}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
            <h3 className="text-lg opacity-90 mb-2">Total Daily Income</h3>
            <p className="text-3xl font-bold">${totalDailyIncome.toFixed(2)}</p>
          </div>
          <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-6 text-white">
            <h3 className="text-lg opacity-90 mb-2">Total Orders Today</h3>
            <p className="text-3xl font-bold">{totalOrders}</p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-40">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="text-red-500 text-center p-4">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Store Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Daily Income
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Orders Today
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {incomeData.map((store) => (
                  <tr key={store.store_id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">
                        {store.store_name}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-blue-600 font-medium">
                        ${store.daily_income.toFixed(2)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-gray-900">{store.total_orders}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
