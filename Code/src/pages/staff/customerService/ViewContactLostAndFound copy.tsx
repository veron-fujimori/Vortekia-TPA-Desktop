import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";

type ChatMessage = {
  sender: string;
  content: string;
  timestamp: string;
};

export default function ViewContactLostAndFound() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;
  const name = user.staff_name;
  const role = user.role;
  const sender = name + " - " + role;

  const fetchMessages = async () => {
    try {
      const msgs = await invoke<ChatMessage[]>("get_messages", { group: 2 });
      setMessages(msgs);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 1000);
    return () => clearInterval(interval);
  }, []);

  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    try {
      const updatedMessages = await invoke<ChatMessage[]>("send_message", {
        group: 2,
        sender,
        content: newMessage,
      });
      setMessages(updatedMessages);
      setNewMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  return (
    <div
      style={{
        maxWidth: "400px",
        margin: "auto",
        padding: "20px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h2 style={{ textAlign: "center" }}>Customer Service Chat</h2>
      <div
        style={{
          border: "1px solid #ccc",
          borderRadius: "5px",
          padding: "10px",
          height: "300px",
          overflowY: "auto",
        }}
      >
        {messages.map((msg, index) => (
          <div
            key={index}
            style={{
              padding: "5px",
              margin: "5px 0",
              backgroundColor: msg.sender === sender ? "#d1f4d1" : "#f1f1f1",
              borderRadius: "5px",
              textAlign: msg.sender === sender ? "right" : "left",
            }}
          >
            <div>
              <strong>{msg.sender}:</strong> {msg.content}
            </div>
            <div style={{ fontSize: "12px", color: "#555" }}>
              {msg.timestamp}
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", marginTop: "10px" }}>
        <input
          type="text"
          placeholder="Type a message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && sendMessage()}
          style={{
            flex: 1,
            padding: "5px",
            borderRadius: "5px",
            border: "1px solid #ccc",
          }}
        />
        <button
          onClick={sendMessage}
          style={{
            marginLeft: "5px",
            padding: "5px 10px",
            borderRadius: "5px",
            backgroundColor: "#4CAF50",
            color: "white",
            border: "none",
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}
