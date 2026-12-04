import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";

export default function CreateStaff() {
  const [password, setPassword] = useState("");
  const [staffName, setStaffName] = useState("");
  const [role, setRole] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleCreate = async () => {
    setError("");
    setSuccess("");
    if (!password || !staffName || !role) {
      setError("Please fill in all fields.");
      return;
    }
    await invoke("create_staff", { password, staffName: staffName, role });
    setSuccess("Staff created successfully!");
    setPassword("");
    setStaffName("");
    setRole("");
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-4 text-center">Create Staff</h2>
      {error && (
        <div className="bg-red-100 text-red-700 p-2 mb-4 rounded">{error}</div>
      )}
      {success && (
        <div className="bg-green-100 text-green-700 p-2 mb-4 rounded">
          {success}
        </div>
      )}
      <div className="mb-4">
        <label className="block font-medium mb-1">Password:</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border p-2 rounded"
        />
      </div>
      <div className="mb-4">
        <label className="block font-medium mb-1">Staff Name:</label>
        <input
          type="text"
          value={staffName}
          onChange={(e) => setStaffName(e.target.value)}
          className="w-full border p-2 rounded"
        />
      </div>
      <div className="mb-4">
        <label className="block font-medium mb-1">Role:</label>
        <input
          type="text"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="w-full border p-2 rounded"
        />
      </div>
      <button
        onClick={handleCreate}
        className="w-full bg-green-500 text-white py-2 rounded hover:bg-green-600 transition"
      >
        Create Staff
      </button>
    </div>
  );
}
