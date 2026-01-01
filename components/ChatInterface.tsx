"use client";

import React, { useState, useRef, useEffect } from "react";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { io, Socket } from "socket.io-client";

interface Message {
  role: "user" | "ai";
  content: string;
}

interface ChatInterfaceProps {
  projectId?: string;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ projectId }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      content: "Hello! How can I help you with your project today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Connect to the WebSocket server (Gateway)
    socketRef.current = io("http://localhost:3000");

    socketRef.current.on("chat_response", (response: any) => {
      setMessages((prev) => [
        ...prev,
        { role: "ai", content: response.content || response.response },
      ]);
      setIsLoading(false);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input;
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setInput("");
    setIsLoading(true);

    if (socketRef.current) {
      socketRef.current.emit("chat_message", {
        message: userMessage,
        projectId: projectId,
      });
    } else {
      setIsLoading(false);
      setMessages((prev) => [
        ...prev,
        { role: "ai", content: "Connection error. Please refresh." },
      ]);
    }
  };

  return (
    <div className="flex h-[600px] flex-col rounded-lg border border-gray-200 bg-white shadow-sm  ">
      <div className="border-b border-gray-200 p-4 ">
        <h3 className="text-lg font-semibold text-gray-900 ">AI Assistant</h3>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-4 py-2 text-sm ${
                msg.role === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-900  "
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-500  ">
              Thinking...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-gray-200 p-4 ">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            placeholder="Ask anything..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
          />
          <Button type="submit" isLoading={isLoading} disabled={!input}>
            Send
          </Button>
        </form>
      </div>
    </div>
  );
};
