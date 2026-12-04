import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface IncomeSummary {
  restaurant_id: number;
  restaurant_name: string;
  total_income: number;
}

export default function ViewRestaurantsIncome() {
  const [incomes, setIncomes] = useState<IncomeSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchIncome() {
      try {
        const result = await invoke<IncomeSummary[]>("get_daily_income");
        setIncomes(result);
      } catch (error) {
        console.error("Failed to fetch daily income:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchIncome();
  }, []);

  if (loading) {
    return <p className="text-center py-4">Loading income data...</p>;
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <h1 className="text-4xl font-bold text-center mb-8">Daily Income</h1>
      {incomes.length > 0 ? (
        <table className="min-w-full border-collapse">
          <thead>
            <tr className="bg-gray-200">
              <th className="py-2 px-4 border">Restaurant ID</th>
              <th className="py-2 px-4 border">Restaurant Name</th>
              <th className="py-2 px-4 border">Total Income</th>
            </tr>
          </thead>
          <tbody>
            {incomes.map((income) => (
              <tr key={income.restaurant_id} className="text-center">
                <td className="py-2 px-4 border">{income.restaurant_id}</td>
                <td className="py-2 px-4 border">{income.restaurant_name}</td>
                <td className="py-2 px-4 border">
                  ${income.total_income.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-center text-gray-500">
          No income data available for today.
        </p>
      )}
    </div>
  );
}
