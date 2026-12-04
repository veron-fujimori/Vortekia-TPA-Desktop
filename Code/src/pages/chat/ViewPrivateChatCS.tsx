import React, { useState, useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";

interface ChatMessage {
  sender: string;
  content: string;
  timestamp: string;
}

interface Customer {
  customer_id: number;
  customer_name: string;
}

const PrivateChatCS: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null
  );
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [staffName, setStaffName] = useState("");
  const [staffId, setStaffId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const storedStaff = localStorage.getItem("staff");
    if (storedStaff) {
      const staff = JSON.parse(storedStaff);
      setStaffName(staff.staff_name);
      setStaffId(staff.staff_id);
    }
  }, []);

  const fetchCustomerList = async () => {
    if (staffId) {
      try {
        const custList: [number, string][] = await invoke(
          "get_customers_for_official",
          { officialId: staffId }
        );
        const list = custList.map(([id, name]) => ({
          customer_id: id,
          customer_name: name,
        }));
        setCustomers(list);
      } catch (error) {
        console.error("Error fetching customer list:", error);
      }
    }
  };

  useEffect(() => {
    if (staffId) {
      fetchCustomerList();
    }
  }, [staffId]);

  const fetchMessages = async () => {
    if (!selectedCustomer || !staffId) return;
    try {
      const msgs = await invoke<ChatMessage[]>("get_private_messages", {
        senderId: staffId.toString(),
        receiverId: selectedCustomer.customer_id.toString(),
      });
      if (Array.isArray(msgs)) {
        setMessages(msgs);
      } else {
        setMessages([]);
      }
      scrollToBottom();
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedCustomer || !staffId) return;
    try {
      await invoke("send_private_message", {
        senderId: staffId.toString(),
        receiverId: selectedCustomer.customer_id.toString(),
        sender: staffName, 
        content: newMessage,
      });
      setNewMessage("");
      fetchMessages();
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  useEffect(() => {
    if (selectedCustomer && staffId) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [selectedCustomer, staffId]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div
      style={{
        maxWidth: "700px",
        margin: "auto",
        padding: "1rem",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h2>Customer Service Chat ({staffName})</h2>
      <div style={{ marginBottom: "1rem" }}>
        <label>Select Customer: </label>
        <select
          value={selectedCustomer?.customer_id || ""}
          onChange={(e) => {
            const id = Number(e.target.value);
            const cust = customers.find((c) => c.customer_id === id) || null;
            setSelectedCustomer(cust);
          }}
        >
          <option value="">-- Select a customer --</option>
          {customers.map((cust) => (
            <option key={cust.customer_id} value={cust.customer_id}>
              {cust.customer_name}
            </option>
          ))}
        </select>
      </div>
      <div
        style={{
          border: "1px solid #ccc",
          borderRadius: "5px",
          height: "450px",
          overflowY: "auto",
          padding: "1rem",
          marginBottom: "1rem",
          backgroundColor: "#f9f9f9",
        }}
      >
        {selectedCustomer ? (
          messages.length === 0 ? (
            <p style={{ textAlign: "center", color: "#666" }}>
              No messages yet with {selectedCustomer.customer_name}.
            </p>
          ) : (
            messages.map((msg, index) => {
              const isCS = msg.sender === staffName;
              return (
                <div
                  key={index}
                  style={{
                    marginBottom: "0.5rem",
                    textAlign: isCS ? "right" : "left",
                  }}
                >
                  <div
                    style={{
                      display: "inline-block",
                      padding: "0.5rem",
                      backgroundColor: isCS ? "#d1f4d1" : "#e8e8e8",
                      borderRadius: "5px",
                    }}
                  >
                    <strong>{isCS ? "You (CS)" : msg.sender}</strong>:{" "}
                    {msg.content}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "#666" }}>
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              );
            })
          )
        ) : (
          <p style={{ textAlign: "center", color: "#666" }}>
            Please select a customer to view the conversation.
          </p>
        )}
        <div ref={messagesEndRef} />
      </div>
      {selectedCustomer && (
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <input
            type="text"
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            style={{
              flex: 1,
              padding: "0.5rem",
              borderRadius: "5px",
              border: "1px solid #ccc",
            }}
          />
          <button
            onClick={sendMessage}
            disabled={!newMessage.trim()}
            style={{
              padding: "0.5rem 1rem",
              borderRadius: "5px",
              backgroundColor: "#4CAF50",
              color: "#fff",
              border: "none",
            }}
          >
            Send
          </button>
        </div>
      )}
    </div>
  );
};

export default PrivateChatCS;
