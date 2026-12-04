import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface StoreIncome {
  store_id: number;
  store_name: string;
  daily_income: number;
  total_orders: number;
}

export default function ViewSalesAssignedStoreIncome() {
  const [storeIncomes, setStoreIncomes] = useState<StoreIncome[]>([]);
  const staffData = localStorage.getItem("staff")
    ? JSON.parse(localStorage.getItem("staff")!)
    : null;
  const salesId = staffData?.staff_id || "";

  useEffect(() => {
    const fetchStoreIncomes = async () => {
      try {
        console.log("Fetching with salesId:", salesId); // Debug log
        const incomes = await invoke<StoreIncome[]>(
          "get_sales_assigned_store_income",
          {
            salesId,
          }
        );
        console.log("Received incomes:", incomes); // Debug log
        setStoreIncomes(incomes);
      } catch (error) {
        console.error("Error fetching store incomes:", error);
        console.error("Error details:", JSON.stringify(error, null, 2)); // Detailed error log
      }
    };

    if (salesId) {
      // Only fetch if salesId exists
      fetchStoreIncomes();
    }
  }, [salesId]);

  const totalDailyIncome = storeIncomes.reduce(
    (sum, store) => sum + store.daily_income,
    0
  );
  const totalOrders = storeIncomes.reduce(
    (sum, store) => sum + store.total_orders,
    0
  );

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* Summary Cards */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-sm font-medium text-gray-500">
            Total Daily Income
          </h3>
          <p className="text-2xl font-bold">${totalDailyIncome.toFixed(2)}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-sm font-medium text-gray-500">Total Orders</h3>
          <p className="text-2xl font-bold">{totalOrders}</p>
        </div>
      </div>

      {/* Store Income Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold">Store Income Details</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Store ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Store Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Daily Income
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Orders
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {storeIncomes.map((store) => (
                <tr key={store.store_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    ST-{store.store_id.toString().padStart(3, "0")}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {store.store_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    ${store.daily_income.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {store.total_orders}
                  </td>
                </tr>
              ))}
              {storeIncomes.length === 0 && (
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
