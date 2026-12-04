import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";

export default function CreateCustomer() {
  const [customerName, setCustomerName] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleCreate = async () => {
    setError("");
    setSuccess("");
    if (!customerName) {
      setError("Please fill in customer name.");
      return;
    }
    try {
      await invoke("create_customer", { customerName });
      setSuccess("Customer created successfully!");
      setCustomerName("");
    } catch (err: any) {
      console.error("Failed to create customer:", err);
      setError("Failed to create customer: " + err);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-4 text-center">Create Customer</h2>
      {error && (
        <div className="bg-red-100 text-red-700 p-2 mb-4 rounded">{error}</div>
      )}
      {success && (
        <div className="bg-green-100 text-green-700 p-2 mb-4 rounded">
          {success}
        </div>
      )}
      <div className="mb-4">
        <label className="block font-medium mb-1">Customer Name:</label>
        <input
          type="text"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          className="w-full border p-2 rounded"
        />
      </div>
      <button
        onClick={handleCreate}
        className="w-full bg-green-500 text-white py-2 rounded hover:bg-green-600 transition"
      >
        Create Customer
      </button>
    </div>
  );
}
