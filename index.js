import { useState, useRef, useEffect } from "react";
import Head from "next/head";

function TypingDots() {
  return (
    <div style={{ display: "flex", gap: 5, alignItems: "center", padding: "14px 16px" }}>
      {[0, 1, 2].map(i => (
        <span key={i} style={{
          width: 7, height: 7, background: "#7070a0", borderRadius: "50%",
          display: "inline-block",
          animation: `bounce 1.2s infinite ${i * 0.2}s`
        }} />
      ))}
    </div>
  );
}

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatRef = useRef(null);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, loading]);

  async function sendMessage() {
    const text = input.trim();
    if (!text || loading) return;

    const newMessages = [...messages, { role: "user", text }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    const history = newMessages.map(m => ({
      role: m.role === "user" ? "user" : "assistant",
      content: m.text
    }));

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history })
      });

      const data = await res.json();
      if (data.error) {
        setMessages(prev => [...prev, { role: "ai", text: "⚠️ خطأ: " + data.error.message }]);
      } else {
        const reply = data.content[0].text;
        setMessages(prev => [...prev, { role: "ai", text: reply }]);
      }
    } catch {
      setMessages(prev => [...prev, { role: "ai", text: "⚠️ في مشكلة في الاتصال، جرب ثاني." }]);
    }
    setLoading(false);
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  }

  return (
    <>
      <Head>
        <title>3zam AI</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700;900&display=swap" rel="stylesheet" />
      </Head>

      <style>{`
        @keyframes bounce {
          0%,60%,100%{transform:translateY(0)}
          30%{transform:translateY(-8px)}
        }
        @keyframes fadeUp {
          from{opacity:0;transform:translateY(12px)}
          to{opacity:1;transform:translateY(0)}
        }
        @keyframes pulse {
          0%,100%{opacity:1;transform:scale(1)}
          50%{opacity:0.5;transform:scale(1.4)}
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Tajawal', sans-serif; }
        ::-webkit-scrollbar{width:4px}
        ::-webkit-scrollbar-thumb{background:#2a2a3f;border-radius:4px}
      `}</style>

      <div style={{
        fontFamily: "'Tajawal', sans-serif",
        background: "#0a0a0f",
        color: "#e8e8f0",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        direction: "rtl"
      }}>

        {/* نجوم الخلفية */}
        <div style={{
          position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
          backgroundImage: `
            radial-gradient(1px 1px at 20% 30%, rgba(255,255,255,0.4) 0%, transparent 100%),
            radial-gradient(1px 1px at 80% 10%, rgba(255,255,255,0.3) 0%, transparent 100%),
            radial-gradient(1px 1px at 50% 60%, rgba(255,255,255,0.2) 0%, transparent 100%),
            radial-gradient(2px 2px at 35% 15%, rgba(108,99,255,0.5) 0%, transparent 100%),
            radial-gradient(2px 2px at 65% 85%, rgba(255,101,132,0.4) 0%, transparent 100%)
          `
        }} />

        {/* Header */}
        <header style={{
          position: "relative", zIndex: 10,
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: "18px 24px", borderBottom: "1px solid #2a2a3f",
          background: "rgba(10,10,15,0.9)", backdropFilter: "blur(12px)", gap: 12
        }}>
          <div style={{ width: 8, height: 8, background: "#4ade80", borderRadius: "50%", animation: "pulse 2s infinite" }} />
          <div style={{
            fontSize: "2rem", fontWeight: 900,
            background: "linear-gradient(135deg,#6c63ff,#ff6584)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"
          }}>3zam</div>
          <span style={{
            background: "linear-gradient(135deg,#6c63ff,#ff6584)", color: "white",
            fontSize: "0.65rem", fontWeight: 700, padding: "3px 8px",
            borderRadius: 20, letterSpacing: 1
          }}>AI</span>
        </header>

        {/* المحادثة */}
        <div ref={chatRef} style={{
          flex: 1, overflowY: "auto", padding: "24px 16px",
          display: "flex", flexDirection: "column", gap: 16,
          position: "relative", zIndex: 1
        }}>
          {messages.length === 0 && (
            <div style={{ textAlign: "center", padding: "40px 20px", animation: "fadeUp 0.6s ease" }}>
              <div style={{ fontSize: "3.5rem", marginBottom: 12 }}>🤖</div>
              <h2 style={{
                fontSize: "1.5rem", fontWeight: 700, marginBottom: 8,
                background: "linear-gradient(135deg,#6c63ff,#ff6584)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"
              }}>وش تبي تعرف اليوم؟</h2>
              <p style={{ color: "#7070a0" }}>اسألني أي شي وأنا أساعدك</p>
            </div>
          )}

          {messages.map((m, i) => {
            const isUser = m.role === "user";
            return (
              <div key={i} style={{
                display: "flex", gap: 10, maxWidth: "80%",
                animation: "fadeUp 0.3s ease",
                alignSelf: isUser ? "flex-start" : "flex-end",
                flexDirection: isUser ? "row-reverse" : "row"
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: "50%",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "1rem", flexShrink: 0,
                  background: isUser ? "linear-gradient(135deg,#6c63ff,#ff6584)" : "#1a1a26",
                  border: isUser ? "none" : "1px solid #2a2a3f"
                }}>
                  {isUser ? "👤" : "🤖"}
                </div>
                <div style={{
                  padding: "12px 16px",
                  borderRadius: 16,
                  borderTopRightRadius: isUser ? 4 : 16,
                  borderTopLeftRadius: isUser ? 16 : 4,
                  fontSize: "1rem", lineHeight: 1.6, wordBreak: "break-word",
                  background: isUser ? "#6c63ff" : "#1e1e2e",
                  color: isUser ? "white" : "#e8e8f0",
                  border: isUser ? "none" : "1px solid #2a2a3f",
                  whiteSpace: "pre-wrap"
                }}>
                  {m.text}
                </div>
              </div>
            );
          })}

          {loading && (
            <div style={{ display: "flex", gap: 10, maxWidth: "80%", alignSelf: "flex-end" }}>
              <div style={{
                width: 36, height: 36, borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                background: "#1a1a26", border: "1px solid #2a2a3f"
              }}>🤖</div>
              <div style={{ background: "#1e1e2e", border: "1px solid #2a2a3f", borderRadius: 16, borderTopLeftRadius: 4 }}>
                <TypingDots />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer style={{
          position: "relative", zIndex: 10, padding: 16,
          borderTop: "1px solid #2a2a3f",
          background: "rgba(10,10,15,0.95)", backdropFilter: "blur(12px)"
        }}>
          <div style={{
            display: "flex", gap: 10, alignItems: "flex-end",
            background: "#1a1a26", border: "1px solid #2a2a3f",
            borderRadius: 16, padding: "10px 14px"
          }}>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="اكتب سؤالك هنا..."
              rows={1}
              style={{
                flex: 1, background: "transparent", border: "none", outline: "none",
                color: "#e8e8f0", fontFamily: "'Tajawal', sans-serif",
                fontSize: "1rem", resize: "none", maxHeight: 120, lineHeight: 1.5,
                direction: "rtl"
              }}
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              style={{
                background: "linear-gradient(135deg,#6c63ff,#ff6584)",
                border: "none", borderRadius: 10, width: 40, height: 40,
                cursor: loading || !input.trim() ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0, opacity: loading || !input.trim() ? 0.4 : 1,
                transition: "opacity 0.2s"
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="white" style={{ transform: "scaleX(-1)" }}>
                <path d="M2 21L23 12 2 3v7l15 2-15 2v7z"/>
              </svg>
            </button>
          </div>
          <p style={{ textAlign: "center", color: "#7070a0", fontSize: "0.75rem", marginTop: 8 }}>
            اضغط Enter للإرسال • Shift+Enter لسطر جديد
          </p>
        </footer>
      </div>
    </>
  );
}
