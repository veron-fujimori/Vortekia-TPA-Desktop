import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  PenToolIcon as Tool,
  Wrench,
  X,
  RefreshCw,
  ChevronDown,
  Search,
} from "lucide-react";

interface MaintenanceReport {
  report_id: number;
  ride_id: number;
  issue_description: string;
  report_timestamp: string;
  status: string;
}

const UpdateReportComponent = () => {
  const [reports, setReports] = useState<MaintenanceReport[]>([]);
  const [filteredReports, setFilteredReports] = useState<MaintenanceReport[]>(
    []
  );
  const [selectedReport, setSelectedReport] =
    useState<MaintenanceReport | null>(null);
  const [newStatus, setNewStatus] = useState<string>("");
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showModal, setShowModal] = useState<boolean>(false);

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    let result = [...reports];

    if (searchTerm) {
      result = result.filter(
        (report) =>
          report.issue_description
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          report.ride_id.toString().includes(searchTerm)
      );
    }

    if (statusFilter !== "all") {
      result = result.filter((report) => report.status === statusFilter);
    }

    setFilteredReports(result);
  }, [reports, searchTerm, statusFilter]);

  const fetchReports = async () => {
    setIsLoading(true);
    try {
      const data = await invoke<MaintenanceReport[]>("get_maintenance_reports");
      setReports(data);
      setFilteredReports(data);
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateReportStatus = async () => {
    if (!selectedReport || !newStatus) return;

    setIsUpdating(true);
    try {
      await invoke("update_maintenance_report_status", {
        reportId: selectedReport.report_id,
        newStatus,
      });
      await fetchReports();
      setNewStatus("");
      setSelectedReport(null);
      setShowModal(false);
    } catch (error) {
      console.error("Error updating status:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Pending":
        return <Clock className="h-5 w-5 text-amber-500" />;
      case "In Progress":
        return <Wrench className="h-5 w-5 text-blue-500" />;
      case "Resolved":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "Pending":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "In Progress":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Resolved":
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 text-white p-3 rounded-lg shadow-lg">
              <Tool className="h-6 w-6" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-purple-700">
              Maintenance Dashboard
            </h1>
          </div>

          <button
            onClick={fetchReports}
            className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm hover:shadow transition-all text-gray-700 border border-gray-200"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-lg p-4 mb-6 border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
            </div>

            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all pr-10"
              >
                <option value="all">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <ChevronDown className="h-5 w-5 text-gray-400" />
              </div>
            </div>

            <div className="text-right text-gray-500 flex items-center justify-end">
              {filteredReports.length}{" "}
              {filteredReports.length === 1 ? "report" : "reports"} found
            </div>
          </div>
        </div>

        {/* Reports Grid */}
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-700"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReports.length === 0 ? (
              <div className="col-span-full bg-white rounded-xl shadow p-8 text-center">
                <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  No Reports Found
                </h3>
                <p className="text-gray-600">
                  Try adjusting your search or filter criteria
                </p>
              </div>
            ) : (
              filteredReports.map((report) => (
                <div
                  key={report.report_id}
                  className="group bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 transform hover:-translate-y-1"
                >
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-2">
                        <div className="bg-blue-100 text-blue-700 p-2 rounded-lg">
                          <Tool className="h-5 w-5" />
                        </div>
                        <span className="font-bold text-gray-800">
                          Ride #{report.ride_id}
                        </span>
                      </div>
                      <div
                        className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadgeClass(
                          report.status
                        )} flex items-center gap-1.5`}
                      >
                        {getStatusIcon(report.status)}
                        {report.status}
                      </div>
                    </div>

                    <div className="mb-4">
                      <h3 className="font-semibold text-gray-800 mb-1">
                        Issue Description
                      </h3>
                      <p className="text-gray-600">
                        {report.issue_description}
                      </p>
                    </div>

                    <div className="text-xs text-gray-500 mb-4">
                      Reported on{" "}
                      {new Date(report.report_timestamp).toLocaleString()}
                    </div>

                    <button
                      onClick={() => {
                        setSelectedReport(report);
                        setNewStatus(report.status);
                        setShowModal(true);
                      }}
                      className="w-full py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium shadow-sm hover:shadow transition-all flex items-center justify-center gap-2"
                    >
                      <Wrench className="h-4 w-4" />
                      Update Status
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && selectedReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 transform animate-[scaleIn_0.3s_ease-out]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">
                Update Report Status
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-6">
              <p className="text-gray-600 mb-2">
                <span className="font-semibold">Ride ID:</span>{" "}
                {selectedReport.ride_id}
              </p>
              <p className="text-gray-600 mb-4">
                <span className="font-semibold">Issue:</span>{" "}
                {selectedReport.issue_description}
              </p>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Status:
                  <span
                    className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(
                      selectedReport.status
                    )}`}
                  >
                    {selectedReport.status}
                  </span>
                </label>

                <div className="mt-3 space-y-3">
                  {["Pending", "In Progress", "Resolved"].map((status) => (
                    <label
                      key={status}
                      className={`flex items-center p-3 rounded-lg border ${
                        newStatus === status
                          ? "border-blue-500 bg-blue-50 ring-2 ring-blue-200"
                          : "border-gray-200 hover:bg-gray-50"
                      } cursor-pointer transition-all`}
                    >
                      <input
                        type="radio"
                        name="status"
                        value={status}
                        checked={newStatus === status}
                        onChange={() => setNewStatus(status)}
                        className="sr-only"
                      />
                      <div className="flex items-center gap-3">
                        {getStatusIcon(status)}
                        <span className="font-medium text-gray-800">
                          {status}
                        </span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={updateReportStatus}
                disabled={isUpdating || newStatus === selectedReport.status}
                className={`flex-1 py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 ${
                  isUpdating || newStatus === selectedReport.status
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 shadow-sm hover:shadow"
                }`}
              >
                {isUpdating ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UpdateReportComponent;
