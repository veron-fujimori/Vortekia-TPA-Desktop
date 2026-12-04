import React, { useState, useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";

interface ChatMessage {
  sender: string;
  content: string;
  timestamp: string;
}
const OA = "CareAndMaintenanceOA";

const PrivateChatToCNMOA: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [staffId, setStaffId] = useState<string | null>(null);
  const [staffName, setStaffName] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const storedStaff = localStorage.getItem("staff");
    if (storedStaff) {
      const staff = JSON.parse(storedStaff);
      setStaffId(staff.staff_id);
      setStaffName(staff.staff_name);
    }
  }, []);

  const fetchMessages = async () => {
    if (!staffId) return;
    try {
      const msgs = await invoke<ChatMessage[]>("get_private_messages", {
        senderId: staffId,
        receiverId: OA,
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
    if (!newMessage.trim() || !staffId) return;
    try {
      await invoke("send_private_message", {
        senderId: staffId,
        receiverId: OA,
        sender: staffName,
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
    if (staffId) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [staffId]);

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
      <h2>
        Chat with Care And Maintenance OA
      </h2>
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
            const isSender = msg.sender === staffName;
            return (
              <div
                key={index}
                style={{
                  marginBottom: "0.5rem",
                  textAlign: isSender ? "right" : "left",
                }}
              >
                <div
                  style={{
                    display: "inline-block",
                    padding: "0.5rem",
                    backgroundColor: isSender ? "#d1f4d1" : "#f1f1f1",
                    borderRadius: "5px",
                  }}
                >
                  <strong>{isSender ? "You" : msg.sender}</strong>:{" "}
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

export default PrivateChatToCNMOA;
