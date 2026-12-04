import React, { useState, useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";

interface ChatMessage {
  sender: string;
  content: string;
  timestamp: string;
}

interface Contact {
  staff_id: string;
  staff_name: string;
}

const OA = "CareAndMaintenanceOA";

const CareAndMaintenanceOA: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [officialName, setOfficialName] = useState("");
  const [officialId, setOfficialId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const storedStaff = localStorage.getItem("staff");
    if (storedStaff) {
      const staff = JSON.parse(storedStaff);
      setOfficialName(staff.staff_name);
      setOfficialId(staff.staff_id);
    }
  }, []);
  const fetchContactList = async () => {
    if (officialId) {
      try {
        const contactList: [string, string][] = await invoke(
          "get_staff_for_official",
          { officialId: OA }
        );
        const list = contactList.map(([id, name]) => ({
          staff_id: id,
          staff_name: name,
        }));
        setContacts(list);
      } catch (error) {
        console.error("Error fetching contact list:", error);
      }
    }
  };

  useEffect(() => {
    if (officialId) {
      fetchContactList();
    }
  }, [officialId]);

  const fetchMessages = async () => {
    if (!selectedContact || !officialId) return;
    try {
      const msgs = await invoke<ChatMessage[]>("get_private_messages", {
        senderId: selectedContact.staff_id,
        receiverId: OA,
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
    if (!newMessage.trim() || !selectedContact || !officialId) return;
    try {
      await invoke("send_private_message", {
        senderId: OA,
        receiverId: selectedContact.staff_id,
        sender: officialName,
        content: newMessage,
      });
      setNewMessage("");
      fetchMessages();
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  useEffect(() => {
    if (selectedContact && officialId) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [selectedContact, officialId]);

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
      <h2>Official Chat ({officialName})</h2>
      <div style={{ marginBottom: "1rem" }}>
        <label>Select Contact: </label>
        <select
          value={selectedContact?.staff_id || ""}
          onChange={(e) => {
            const id = e.target.value;
            const contact = contacts.find((c) => c.staff_id === id) || null;
            setSelectedContact(contact);
          }}
        >
          <option value="">-- Select a contact --</option>
          {contacts.map((contact) => (
            <option key={contact.staff_id} value={contact.staff_id}>
              {contact.staff_name}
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
        {selectedContact ? (
          messages.length === 0 ? (
            <p style={{ textAlign: "center", color: "#666" }}>
              No messages yet with {selectedContact.staff_name}.
            </p>
          ) : (
            messages.map((msg, index) => {
              const isOfficial = msg.sender === officialName;
              return (
                <div
                  key={index}
                  style={{
                    marginBottom: "0.5rem",
                    textAlign: isOfficial ? "right" : "left",
                  }}
                >
                  <div
                    style={{
                      display: "inline-block",
                      padding: "0.5rem",
                      backgroundColor: isOfficial ? "#d1f4d1" : "#e8e8e8",
                      borderRadius: "5px",
                    }}
                  >
                    <strong>
                      {isOfficial ? "You (Official)" : msg.sender}
                    </strong>
                    : {msg.content}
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
            Please select a contact to view the conversation.
          </p>
        )}
        <div ref={messagesEndRef} />
      </div>
      {selectedContact && (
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

export default CareAndMaintenanceOA;
