import { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Order {
  order_id: number;
  order_status: string;
}

export default function UpdateOrderStatusDropdown() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [nextStatus, setNextStatus] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [error, setError] = useState<string>("");

  const allowedTransitions: Record<string, string> = {
    pending: "cooking",
    cooking: "ready to serve",
    "ready to serve": "complete",
  };

  useEffect(() => {
    async function fetchOrders() {
      try {
        const fetchedOrders: Order[] = await invoke("get_all_orders");
        setOrders(fetchedOrders);
      } catch (err) {
        console.error("Failed to fetch orders:", err);
        setError("Failed to fetch orders.");
      }
    }
    fetchOrders();
  }, []);

  useEffect(() => {
    if (selectedOrderId !== null) {
      const selected =
        orders.find((o) => o.order_id === selectedOrderId) || null;
      setOrder(selected);
      if (selected) {
        const currentStatus = selected.order_status.toLowerCase();
        const allowed = allowedTransitions[currentStatus];
        setNextStatus(allowed || "");
      }
    } else {
      setOrder(null);
      setNextStatus("");
    }
  }, [selectedOrderId, orders]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!order || !nextStatus) {
      setError("No valid order or next status available.");
      return;
    }
    try {
      await invoke("update_order_status", {
        orderId: order.order_id,
        newStatus: nextStatus,
      });
      setMessage("Order status updated successfully!");
      const updatedOrders: Order[] = await invoke("get_all_orders");
      setOrders(updatedOrders);
    } catch (err) {
      console.error("Update failed:", err);
      setError("Update failed!");
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white shadow-lg rounded">
      {/* <NavbarCustomer /> */}
      <h1 className="text-2xl font-bold mb-4 text-center">
        Update Order Status
      </h1>
      {error && <p className="text-red-600 mb-2">{error}</p>}
      {message && <p className="text-green-600 mb-2">{message}</p>}
      <div className="mb-4">
        <label className="block font-medium mb-1">Select Order:</label>
        <select
          value={selectedOrderId !== null ? selectedOrderId.toString() : ""}
          onChange={(e: ChangeEvent<HTMLSelectElement>) => {
            const val = e.target.value;
            setSelectedOrderId(val === "" ? null : parseInt(val, 10));
          }}
          className="w-full p-2 border rounded"
        >
          <option value="">-- Select an Order --</option>
          {orders.map((o) => (
            <option key={o.order_id} value={o.order_id}>
              Order #{o.order_id} ({o.order_status})
            </option>
          ))}
        </select>
      </div>
      {order && nextStatus && (
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block font-medium mb-1">Update To:</label>
            <select
              value={nextStatus}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setNextStatus(e.target.value)
              }
              className="w-full p-2 border rounded"
            >
              <option value={nextStatus}>{nextStatus}</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full bg-green-500 text-white py-2 rounded hover:bg-green-600 transition"
          >
            Update Status
          </button>
        </form>
      )}
    </div>
  );
}
