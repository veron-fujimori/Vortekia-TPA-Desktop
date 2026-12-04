"use client";

import type React from "react";
import { useState, useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";

interface ChatMessage {
  sender: string;
  content: string;
  timestamp: string;
}

const getUserData = () => {
  const storedUser = localStorage.getItem("staff");
  const user = storedUser ? JSON.parse(storedUser) : null;
  return {
    name: user?.staff_name || "Unknown",
    role: user?.role || "staff",
  };
};

const roleGroups: { [key: string]: number } = {
  "lost and found staff": 1,
  chef: 2,
  waiter: 2,
  "f&b supervisor": 2,
  "ride staff": 3,
  "ride manager": 3,
  "maintenance staff": 4,
  "maintenance manager": 4,
  "sales associate": 5,
  "retail manager": 5,
  coo: 6,
  cfo: 6,
  ceo: 6,
};

const GroupChat: React.FC = () => {
  const [{ name, role }, setUserData] = useState(getUserData);
  const GROUP_ID = roleGroups[role.toLowerCase()] ?? -1;
  const sender = `${name} - ${role}`;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [shouldScrollToBottom, setShouldScrollToBottom] = useState(true);
  const previousMessagesLength = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleStorageChange = () => {
      setUserData(getUserData());
      window.location.reload();
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const scrollToBottom = () => {
    if (messagesEndRef.current && shouldScrollToBottom) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  const fetchMessages = async () => {
    try {
      const result = await invoke("get_messages", { group: GROUP_ID });
      if (Array.isArray(result)) {
        setMessages(result);
      } else {
        console.error("get_messages did not return an array:", result);
        setMessages([]);
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    try {
      setShouldScrollToBottom(true);
      const result = await invoke("send_message", {
        group: GROUP_ID,
        sender,
        content: newMessage,
      });
      if (Array.isArray(result)) {
        setMessages(result);
      } else {
        console.error("send_message did not return an array:", result);
      }
      setNewMessage("");
      inputRef.current?.focus();
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (messages.length > previousMessagesLength.current) {
      if (
        shouldScrollToBottom ||
        (messages.length > 0 &&
          isCurrentUser(messages[messages.length - 1].sender))
      ) {
        const timer = setTimeout(() => {
          scrollToBottom();
        }, 100);
        return () => clearTimeout(timer);
      }
    }
    previousMessagesLength.current = messages.length;
  }, [messages]);

  const formatTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return timestamp;
    }
  };

  const isCurrentUser = (msgSender: string) => {
    return msgSender === sender;
  };

  useEffect(() => {
    scrollToBottom();
  }, []);

  const handleScroll = () => {
    if (chatContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } =
        chatContainerRef.current;
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
      setShouldScrollToBottom(isAtBottom);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-2rem)] max-w-3xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-4 shadow">
        <h2 className="text-xl font-semibold">Group Chat</h2>
        <div className="text-sm opacity-90 mt-1">
          Logged in as <span className="font-medium">{name}</span> ({role})
        </div>
      </div>

      {/* Chat Messages */}
      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-3"
        onScroll={handleScroll}
      >
        {Array.isArray(messages) && messages.length > 0 ? (
          messages.map((msg, index) => {
            const isSelf = isCurrentUser(msg.sender);
            return (
              <div
                key={index}
                className={`flex ${
                  isSelf ? "justify-end" : "justify-start"
                } transition-opacity duration-300 ease-in-out`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-4 py-2 shadow-sm
                    ${
                      isSelf
                        ? "bg-blue-500 text-white rounded-br-none"
                        : "bg-gray-100 text-gray-800 rounded-bl-none"
                    }`}
                >
                  <div
                    className={`text-xs font-medium mb-1 ${
                      isSelf ? "text-blue-100" : "text-gray-500"
                    }`}
                  >
                    {msg.sender}
                  </div>
                  <div className="text-sm whitespace-pre-wrap break-words">
                    {msg.content}
                  </div>
                  <div
                    className={`text-xs mt-1 text-right ${
                      isSelf ? "text-blue-100" : "text-gray-400"
                    }`}
                  >
                    {formatTime(msg.timestamp)}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            No messages yet. Start the conversation!
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 p-4 bg-gray-50">
        <div className="flex items-center space-x-2">
          <input
            ref={inputRef}
            type="text"
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={sendMessage}
            disabled={!newMessage.trim()}
            className="bg-blue-500 hover:bg-blue-600 text-white rounded-full p-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m22 2-7 20-4-9-9-4Z"></path>
              <path d="M22 2 11 13"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default GroupChat;
