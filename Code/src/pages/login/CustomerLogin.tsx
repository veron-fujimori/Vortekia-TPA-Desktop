import { useState, useContext } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useNavigate } from "react-router-dom";
import { UserContext } from "./UserContext";

export default function CustomerLogin() {
  const [customerId, setCustomerId] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { setUser } = useContext(UserContext);

  const handleLogin = async () => {
    if (!customerId) {
      setError("Please enter your Customer ID");
      return;
    }
    setError("");

    try {
        let customer = await invoke<{
        customer_id: string;
        customer_name: string;
      }>("customer_login", { customerId });

      if (customer) {
          const loggedInCustomer = {
            customer_id: customer.customer_id,
            customer_name: customer.customer_name,
            customer_role: "customer",
          };
          localStorage.setItem("customer", JSON.stringify(loggedInCustomer));
        setUser(loggedInCustomer);
        navigate(`/customer/${customer.customer_id}-${customer.customer_name}`);
      } else {
        setError("Customer ID not valid.");
      }
    } catch (err) {
      setError("Login failed: " + err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded shadow-sm p-6 w-full max-w-sm">
        <h1 className="text-xl font-bold text-center mb-6">Visitor Login</h1>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="customerId"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Visitor ID
            </label>
            <input
              id="customerId"
              type="text"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-green-500"
              placeholder="Enter your Visitor ID"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm">
              {error}
            </div>
          )}

          <button
            onClick={handleLogin}
            className="w-full bg-blue-600 text-white rounded py-2 px-4 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
}
