"use client";

import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface StoreIncomeSummary {
  store_id: number;
  store_name: string;
  income: number;
  transactions: number;
}

interface SouvenirSummary {
  souvenir_id: number;
  souvenir_name: string;
  total_sold: number;
  income: number;
}

interface MenuItemSales {
  menu_item_id: number;
  menu_item_name: string;
  quantity_sold: number;
  unit_price: number;
  total_income: number;
}

interface RestaurantIncomeSummary {
  restaurant_id: number;
  restaurant_name: string;
  income: number;
  orders: number;
  menu_items: MenuItemSales[];
}

interface MarketingConsumptionReport {
  store_income: StoreIncomeSummary[];
  souvenir_income: SouvenirSummary[];
  total_income: number;
}

interface ConsumptionReport {
  restaurant_income: RestaurantIncomeSummary[];
  total_income: number;
}

interface FinancialReport {
  marketing_consumption: MarketingConsumptionReport;
  consumption: ConsumptionReport;
  start_date: string;
  end_date: string;
}

export default function ViewFinancialReports() {
  const [reports, setReports] = useState<FinancialReport | null>(null);
  const [dateRange, setDateRange] = useState<"day" | "week" | "month">("day");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    fetchReports();
  }, [dateRange]);

  const fetchReports = async () => {
    try {
      setLoading(true);

      const dates = await invoke<[string, string]>("get_date_range_report", {
        rangeType: dateRange,
      });

      const marketingReport = await invoke<MarketingConsumptionReport>(
        "get_marketing_consumption_report",
        {
          startDate: dates[0],
          endDate: dates[1],
        }
      );

      const consumptionReport = await invoke<ConsumptionReport>(
        "get_consumption_report",
        {
          startDate: dates[0],
          endDate: dates[1],
        }
      );

      setReports({
        marketing_consumption: marketingReport,
        consumption: consumptionReport,
        start_date: dates[0],
        end_date: dates[1],
      });
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getDateRangeLabel = () => {
    if (!reports) return "";
    return `${formatDate(reports.start_date)} - ${formatDate(
      reports.end_date
    )}`;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto bg-white">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Financial Reports
          </h1>
          {reports && (
            <p className="text-sm text-gray-500">{getDateRangeLabel()}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <select
            value={dateRange}
            onChange={(e) =>
              setDateRange(e.target.value as "day" | "week" | "month")
            }
            className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent text-sm"
          >
            <option value="day">Daily</option>
            <option value="week">Weekly</option>
            <option value="month">Monthly</option>
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab("overview")}
              className={`py-2 px-4 text-sm font-medium ${
                activeTab === "overview"
                  ? "border-b-2 border-gray-800 text-gray-800"
                  : "text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab("details")}
              className={`ml-4 py-2 px-4 text-sm font-medium ${
                activeTab === "details"
                  ? "border-b-2 border-gray-800 text-gray-800"
                  : "text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Detailed Reports
            </button>
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="h-[300px] w-full rounded-lg bg-gray-100 animate-pulse"></div>
              <div className="h-[300px] w-full rounded-lg bg-gray-100 animate-pulse"></div>
            </div>
          ) : reports ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Marketing Division Card */}
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-medium text-gray-800">
                      Marketing Division
                    </h2>
                    <span className="px-2.5 py-1 text-sm rounded-full bg-gray-100 text-gray-800 font-medium">
                      {formatCurrency(
                        reports.marketing_consumption.total_income
                      )}
                    </span>
                  </div>
                </div>
                <div className="px-6 py-4">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-2">
                        Store Performance
                      </h3>
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th
                                scope="col"
                                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                              >
                                Store
                              </th>
                              <th
                                scope="col"
                                className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                              >
                                Income
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {reports.marketing_consumption.store_income.map(
                              (store) => (
                                <tr
                                  key={store.store_id}
                                  className="hover:bg-gray-50"
                                >
                                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-800">
                                    {store.store_name}
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 text-right">
                                    {formatCurrency(store.income)}
                                  </td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Consumption Division Card */}
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-medium text-gray-800">
                      Consumption Division
                    </h2>
                    <span className="px-2.5 py-1 text-sm rounded-full bg-gray-100 text-gray-800 font-medium">
                      {formatCurrency(reports.consumption.total_income)}
                    </span>
                  </div>
                </div>
                <div className="px-6 py-4">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-2">
                        Restaurant Performance
                      </h3>
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th
                                scope="col"
                                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                              >
                                Restaurant
                              </th>
                              <th
                                scope="col"
                                className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                              >
                                Income
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {reports.consumption.restaurant_income.map(
                              (restaurant) => (
                                <tr
                                  key={restaurant.restaurant_id}
                                  className="hover:bg-gray-50"
                                >
                                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-800">
                                    {restaurant.restaurant_name}
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 text-right">
                                    {formatCurrency(restaurant.income)}
                                  </td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 flex items-center justify-center h-[300px]">
              <p className="text-gray-500">No reports available</p>
            </div>
          )}
        </div>
      )}

      {activeTab === "details" && (
        <div className="space-y-6">
          {loading ? (
            <div className="grid grid-cols-1 gap-6">
              <div className="h-[400px] w-full rounded-lg bg-gray-100 animate-pulse"></div>
              <div className="h-[400px] w-full rounded-lg bg-gray-100 animate-pulse"></div>
            </div>
          ) : reports ? (
            <div className="grid grid-cols-1 gap-6">
              {/* Souvenir Sales Card */}
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-medium text-gray-800">
                    Souvenir Sales
                  </h2>
                </div>
                <div className="px-6 py-4">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th
                            scope="col"
                            className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            ID
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Name
                          </th>
                          <th
                            scope="col"
                            className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Income
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {reports.marketing_consumption.souvenir_income.map(
                          (souvenir) => (
                            <tr
                              key={souvenir.souvenir_id}
                              className="hover:bg-gray-50"
                            >
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                                {souvenir.souvenir_id}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-800">
                                {souvenir.souvenir_name}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 text-right">
                                {formatCurrency(souvenir.income)}
                              </td>
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Menu Item Sales Card */}
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-medium text-gray-800">
                    Menu Item Sales
                  </h2>
                </div>
                <div className="px-6 py-4">
                  <div className="space-y-8">
                    {reports.consumption.restaurant_income.map((restaurant) => (
                      <div key={restaurant.restaurant_id} className="space-y-3">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium text-gray-800">
                            {restaurant.restaurant_name}
                          </h3>
                          <span className="px-2.5 py-0.5 text-xs rounded-full bg-gray-100 text-gray-800 font-medium">
                            {formatCurrency(restaurant.income)}
                          </span>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                              <tr>
                                <th
                                  scope="col"
                                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  ID
                                </th>
                                <th
                                  scope="col"
                                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Name
                                </th>
                                <th
                                  scope="col"
                                  className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                                >
                                  Income
                                </th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {restaurant.menu_items.map((item) => (
                                <tr
                                  key={item.menu_item_id}
                                  className="hover:bg-gray-50"
                                >
                                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                                    {item.menu_item_id}
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-800">
                                    {item.menu_item_name}
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 text-right">
                                    {formatCurrency(item.total_income)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 flex items-center justify-center h-[300px]">
              <p className="text-gray-500">No reports available</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
