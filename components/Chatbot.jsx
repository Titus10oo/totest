"use client";

import { useState, useRef, useEffect } from "react";

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hello! I'm your Amanchi Event Assistant. How can I help you manage your events today?" }
  ]);
  const [input, setInput] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input })
      });
      const data = await response.json();

      setMessages(prev => [...prev, { role: "assistant", content: data.reply, image: data.image, data: data.data, action: data.action }]);

      if (data.action === "navigate" && data.target) {
        window.dispatchEvent(new CustomEvent("amanchi-navigate", { detail: data.target }));
      } else if (data.action === "refresh-events") {
        window.dispatchEvent(new CustomEvent("amanchi-refresh-events"));
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I'm having trouble connecting right now." }]);
    }
  };

  const sendEmail = async (emailData) => {
    try {
      setMessages(prev => [...prev, { role: "assistant", content: "Sending emails..." }]);
      const response = await fetch("/api/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(emailData)
      });
      const result = await response.json();
      if (result.success) {
        setMessages(prev => [...prev, { role: "assistant", content: "✅ Emails sent successfully!" }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: "assistant", content: "Failed to send emails." }]);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    // Simulate upload and processing
    setTimeout(() => {
      setMessages(prev => [...prev, { role: "user", content: `Uploaded image: ${file.name}` }]);
      setMessages(prev => [...prev, { role: "assistant", content: "I've received your image. What would you like me to do with it? I can help use it for flier generation or event branding." }]);
      setIsUploading(false);
    }, 1000);
  };

  return (
    <div className="chatbot-container" style={{ position: "fixed", bottom: "24px", right: "24px", zIndex: 1000 }}>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="chatbot-toggle"
          style={{
            width: "56px",
            height: "56px",
            borderRadius: "50%",
            background: "var(--ink)",
            color: "var(--accent)",
            border: "none",
            boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
            fontSize: "24px",
            display: "grid",
            placeItems: "center",
            transition: "transform 0.2s"
          }}
        >
          AI
        </button>
      )}

      {isOpen && (
        <div className="chatbot-window" style={{
          width: "360px",
          height: "500px",
          background: "var(--bg)",
          border: "1px solid var(--line)",
          borderRadius: "var(--radius)",
          boxShadow: "var(--shadow)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden"
        }}>
          <div className="chatbot-header" style={{
            padding: "16px",
            background: "var(--ink)",
            color: "white",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}>
            <strong style={{ color: "var(--accent)" }}>Amanchi Assistant</strong>
            <button onClick={() => setIsOpen(false)} style={{ background: "transparent", border: "none", color: "white", fontSize: "20px" }}>&times;</button>
          </div>

          <div className="chatbot-messages" ref={scrollRef} style={{
            flex: 1,
            padding: "16px",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: "12px"
          }}>
            {messages.map((m, i) => (
              <div key={i} style={{
                alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                maxWidth: "80%",
                padding: "10px 14px",
                borderRadius: "var(--radius)",
                background: m.role === "user" ? "var(--accent-soft)" : "var(--panel-soft)",
                color: "var(--ink)",
                fontSize: "14px",
                border: m.role === "user" ? "1px solid var(--accent)" : "1px solid var(--line)"
              }}>
                {m.content}
                {m.image && (
                  <img src={m.image} alt="Generated flier" style={{ width: "100%", marginTop: "10px", borderRadius: "8px" }} />
                )}
                {m.action === "draft-email" && m.data && (
                  <div style={{ marginTop: "12px", padding: "10px", border: "1px solid var(--line)", borderRadius: "8px", background: "white" }}>
                    <div style={{ fontSize: "12px", fontWeight: "bold", marginBottom: "4px" }}>Email Draft:</div>
                    <div style={{ fontSize: "11px", color: "var(--muted)", marginBottom: "8px" }}>Subject: {m.data.subject}</div>
                    <button
                      className="primary-button"
                      style={{ fontSize: "12px", minHeight: "28px", width: "100%" }}
                      onClick={() => sendEmail(m.data)}
                    >
                      Send Now
                    </button>
                  </div>
                )}
              </div>
            ))}
            {isUploading && <div style={{ fontSize: "12px", color: "var(--muted)" }}>Uploading...</div>}
          </div>

          <form onSubmit={sendMessage} style={{ padding: "16px", borderTop: "1px solid var(--line)", display: "flex", gap: "8px" }}>
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask anything..."
              style={{ flex: 1, height: "36px", borderRadius: "8px" }}
            />
            <label className="icon-button" style={{ width: "36px", height: "36px", cursor: "pointer" }}>
              I
              <input type="file" hidden onChange={handleFileUpload} accept="image/*" />
            </label>
            <button type="submit" className="primary-button" style={{ padding: "0 12px" }}>Send</button>
          </form>
        </div>
      )}
    </div>
  );
}
