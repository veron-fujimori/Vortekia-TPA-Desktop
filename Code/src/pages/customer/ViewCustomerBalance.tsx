"use client";

import { useState, useContext } from "react";
import { invoke } from "@tauri-apps/api/core";
import { UserContext, type Customer } from "../login/UserContext";
import { CreditCard, DollarSign, CheckCircle, AlertCircle } from "lucide-react";

export default function TopUpBalance() {
  const [amount, setAmount] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const { user } = useContext(UserContext);

  const handleTopUp = async () => {
    setError("");
    setSuccess("");
    if (!amount) {
      setError("Please enter an amount.");
      return;
    }

    let customerId;
    if (user && "customer_id" in user) {
      customerId = (user as Customer).customer_id;
      if (!customerId) {
        setError("Customer ID not found.");
        return;
      }
    } else {
      setError("Only customers can top up balance.");
      return;
    }

    const topUpAmount = Number.parseFloat(amount);
    if (isNaN(topUpAmount) || topUpAmount <= 0) {
      setError("Please enter a valid positive amount.");
      return;
    }

    try {
      const result = await invoke<{ balance: number }>("topup_balance", {
        customerId: customerId.toString(),
        amount: topUpAmount,
      });
      setSuccess(`Current Balance: $${result.balance.toFixed(2)}`);
      setAmount("");
    } catch (err: any) {
      console.error("Top up error:", err);
      setError("Failed to top up balance: " + err);
    }
  };

  return (
    <div className="max-w-md mx-auto p-8 bg-white shadow-lg rounded-xl border border-gray-100">
      <div className="flex items-center justify-center mb-6">
        <div className="bg-blue-50 p-3 rounded-full mr-3">
          <CreditCard className="h-6 w-6 text-blue-500" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">Top Up Balance</h2>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 mb-6 rounded-lg flex items-start">
          <AlertCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="bg-green-50 text-green-700 p-4 mb-6 rounded-lg flex items-start animate-fadeIn">
          <CheckCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="mb-6">
        <label className="block font-medium mb-2 text-gray-700">Amount:</label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <DollarSign className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-200"
            placeholder="Enter amount to top up"
          />
        </div>
      </div>

      <button
        onClick={handleTopUp}
        className="w-full bg-blue-500 text-white py-3 px-4 rounded-lg hover:bg-blue-600 transition-all duration-200 font-medium flex items-center justify-center"
      >
        <CreditCard className="h-5 w-5 mr-2" />
        Top Up Balance
      </button>

      <p className="text-center text-gray-500 text-sm mt-6">
        Funds will be added to your virtual balance immediately
      </p>
    </div>
  );
}
