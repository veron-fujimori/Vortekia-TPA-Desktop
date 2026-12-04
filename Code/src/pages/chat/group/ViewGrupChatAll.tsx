import type React from "react";
import { useState, useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";

interface ChatMessage {
  sender: string;
  content: string;
  timestamp: string;
}

const GROUP_ID = 0;

const GroupChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [shouldScrollToBottom, setShouldScrollToBottom] = useState(true);
  const previousMessagesLength = useRef(0);

  const storedUser = localStorage.getItem("staff");
  const user = storedUser ? JSON.parse(storedUser) : null;
  const name = user?.staff_name || "Unknown";
  const role = user?.role || "staff";
  const sender = `${name} - ${role}`;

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
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const scrollTimeoutRef = useRef<number>();

  const handleScroll = () => {
    if (chatContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } =
        chatContainerRef.current;
      const isAtBottom = Math.abs(scrollHeight - scrollTop - clientHeight) < 20;

      if (shouldScrollToBottom !== isAtBottom) {
        setShouldScrollToBottom(isAtBottom);
      }

      clearTimeout(scrollTimeoutRef.current);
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

  return (
    <div style={styles.container}>
      <br />
      <br />
      <h2 style={styles.title}>Group Chat</h2>

      <div
        ref={chatContainerRef}
        style={styles.chatContainer}
        onScroll={handleScroll}
      >
        {Array.isArray(messages) && messages.length > 0 ? (
          messages.map((msg, index) => {
            const isMine = isCurrentUser(msg.sender);
            return (
              <div
                key={index}
                style={{
                  ...styles.messageWrapper,
                  alignSelf: isMine ? "flex-end" : "flex-start",
                }}
              >
                <div
                  style={{
                    ...styles.messageContent,
                    ...(isMine ? styles.myMessage : styles.otherMessage),
                  }}
                >
                  {!isMine && (
                    <div style={styles.messageSender}>{msg.sender}</div>
                  )}
                  <div>{msg.content}</div>
                  <div style={styles.messageTime}>
                    {formatTime(msg.timestamp)}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div style={styles.emptyState}>No messages yet</div>
        )}
        <div ref={messagesEndRef} style={{ float: "left", clear: "both" }} />
      </div>

      <div style={styles.inputContainer}>
        <input
          type="text"
          placeholder="Type your message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          style={styles.input}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button
          onClick={sendMessage}
          style={styles.sendButton}
          disabled={!newMessage.trim()}
        >
          Send
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    flexDirection: "column" as const,
    height: "100vh",
    maxWidth: "800px",
    margin: "0 auto",
    padding: "1rem",
    backgroundColor: "white",
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  title: {
    margin: "0 0 1rem 0",
    fontSize: "1.5rem",
    color: "#333",
    textAlign: "center" as const,
  },
  chatContainer: {
    flex: 1,
    overflowY: "auto" as const,
    display: "flex",
    flexDirection: "column" as const,
    gap: "0.5rem",
    padding: "1rem",
    border: "1px solid #eee",
    borderRadius: "4px",
    backgroundColor: "#f9f9f9",
    height: "calc(100vh - 150px)",
  },
  messageWrapper: {
    display: "flex",
    marginBottom: "0.5rem",
    maxWidth: "80%",
  },
  messageContent: {
    padding: "0.5rem 0.75rem",
    borderRadius: "4px",
    position: "relative" as const,
  },
  myMessage: {
    backgroundColor: "#e6f7ff",
    color: "#333",
  },
  otherMessage: {
    backgroundColor: "#f0f0f0",
    color: "#333",
  },
  messageSender: {
    fontSize: "0.75rem",
    fontWeight: 600,
    marginBottom: "0.25rem",
    color: "#666",
  },
  messageTime: {
    fontSize: "0.7rem",
    color: "#999",
    marginTop: "0.25rem",
    textAlign: "right" as const,
  },
  inputContainer: {
    display: "flex",
    padding: "1rem 0 0 0",
    gap: "0.5rem",
  },
  input: {
    flex: 1,
    padding: "0.5rem 0.75rem",
    borderRadius: "4px",
    border: "1px solid #ddd",
    outline: "none",
  },
  sendButton: {
    backgroundColor: "#1890ff",
    color: "white",
    border: "none",
    borderRadius: "4px",
    padding: "0.5rem 1rem",
    cursor: "pointer",
  },
  emptyState: {
    textAlign: "center" as const,
    color: "#999",
    padding: "2rem",
  },
};

export default GroupChat;
