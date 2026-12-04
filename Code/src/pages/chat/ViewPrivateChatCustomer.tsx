import React, { useState, useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";

interface ChatMessage {
  sender: string;
  content: string;
  timestamp: string;
}

interface CustomerService {
  id: string;
  name: string;
}

const PrivateChatCustomer: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [assignedCS, setAssignedCS] = useState<CustomerService | null>(null);
  const [customerId, setCustomerId] = useState<number | null>(null);
  const [customerName, setCustomerName] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const storedCustomer = localStorage.getItem("customer");
    if (storedCustomer) {
      const customer = JSON.parse(storedCustomer);
      setCustomerId(customer.customer_id);
      setCustomerName(customer.customer_name);
      invoke<CustomerService[]>("get_customer_service_list")
        .then((list) => {
          if (list.length > 0) {
            const randomCS = list[Math.floor(Math.random() * list.length)];
            setAssignedCS(randomCS);
          }
        })
        .catch((error) => console.error("Error fetching CS list:", error));
    }
  }, []);

  const fetchMessages = async () => {
    if (!customerId || !assignedCS) return;
    try {
      const msgs = await invoke<ChatMessage[]>("get_private_messages", {
        senderId: customerId.toString(),
        receiverId: assignedCS.id,
      });
      if (Array.isArray(msgs)) {
        setMessages(msgs);
      }
      scrollToBottom();
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !customerId || !assignedCS) return;
    try {
      await invoke("send_private_message", {
        senderId: customerId.toString(),
        receiverId: assignedCS.id,
        sender: customerName,
        content: newMessage,
      });
      setNewMessage("");
      fetchMessages();
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  useEffect(() => {
    if (customerId && assignedCS) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [customerId, assignedCS]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "auto",
        padding: "1rem",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h2>Chat with {assignedCS ? assignedCS.name : "Loading CS..."} (Customer Service)</h2>
      <div
        style={{
          border: "1px solid #ccc",
          borderRadius: "5px",
          height: "400px",
          overflowY: "auto",
          padding: "1rem",
          marginBottom: "1rem",
        }}
      >
        {messages.length === 0 ? (
          <p style={{ textAlign: "center", color: "#666" }}>No messages yet.</p>
        ) : (
          messages.map((msg, index) => {
            const isCustomer = msg.sender === customerName;
            return (
              <div
                key={index}
                style={{
                  marginBottom: "0.5rem",
                  textAlign: isCustomer ? "right" : "left",
                }}
              >
                <div
                  style={{
                    display: "inline-block",
                    padding: "0.5rem",
                    backgroundColor: isCustomer ? "#d1f4d1" : "#f1f1f1",
                    borderRadius: "5px",
                  }}
                >
                  <strong>{isCustomer ? "You" : msg.sender}</strong>:{" "}
                  {msg.content}
                </div>
                <div style={{ fontSize: "0.8rem", color: "#666" }}>
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>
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
    </div>
  );
};

export default PrivateChatCustomer;
