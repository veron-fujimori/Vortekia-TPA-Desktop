"use client";

import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { PlusCircle, PenToolIcon as Tool, AlertTriangle } from "lucide-react";

interface MaintenanceReport {
  report_id: number;
  ride_id: number;
  issue_description: string;
  report_timestamp: string;
  status: string;
}

const SubmitReportComponent = () => {
  const [reports, setReports] = useState<MaintenanceReport[]>([]);
  const [rideId, setRideId] = useState<number>(0);
  const [issueDescription, setIssueDescription] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const data = await invoke<MaintenanceReport[]>("get_maintenance_reports");
      setReports(data);
    } catch (error) {
      console.error("Error fetching reports:", error);
    }
  };

  const submitReport = async () => {
    if (!rideId || !issueDescription.trim()) return;

    setIsSubmitting(true);
    try {
      await invoke("create_maintenance_report", { rideId, issueDescription });
      setRideId(0);
      setIssueDescription("");
      fetchReports();
    } catch (error) {
      console.error("Error submitting report:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <Tool className="h-8 w-8 text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-800">
          Submit Maintenance Report
        </h1>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
        <h2 className="text-lg font-semibold mb-4 text-gray-700">New Report</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ride ID
            </label>
            <input
              type="number"
              value={rideId || ""}
              onChange={(e) => setRideId(Number(e.target.value))}
              placeholder="Enter ride ID"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Issue Description
            </label>
            <input
              type="text"
              value={issueDescription}
              onChange={(e) => setIssueDescription(e.target.value)}
              placeholder="Describe the issue"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>
        </div>
        <button
          onClick={submitReport}
          disabled={isSubmitting || !rideId || !issueDescription.trim()}
          className={`flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg font-medium transition-all ${
            isSubmitting || !rideId || !issueDescription.trim()
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 shadow-md hover:shadow-lg"
          }`}
        >
          <PlusCircle className="h-5 w-5" />
          {isSubmitting ? "Submitting..." : "Submit Report"}
        </button>
      </div>

      <div className="bg-gray-50 rounded-xl p-6">
        <h2 className="text-lg font-semibold mb-4 text-gray-700 flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-500" />
          Recent Reports
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports.length === 0 ? (
            <p className="text-gray-500 col-span-full text-center py-8">
              No reports found
            </p>
          ) : (
            reports.map((report) => (
              <div
                key={report.report_id}
                className="bg-white rounded-lg shadow p-4 border-l-4 border-blue-500 hover:shadow-md transition-all"
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="font-semibold text-gray-800">
                    Ride #{report.ride_id}
                  </span>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      report.status === "Resolved"
                        ? "bg-green-100 text-green-800"
                        : report.status === "In Progress"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {report.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                  {report.issue_description}
                </p>
                <p className="text-xs text-gray-500">
                  {new Date(report.report_timestamp).toLocaleString()}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default SubmitReportComponent;
