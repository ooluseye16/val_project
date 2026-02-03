import { useState, useEffect, useRef, useCallback } from "react";

// ─── DATA & CONTENT ─────────────────────────────────────────────────

const INTRO_BEAT = {
  id: "intro",
  type: "story",
  text: `There's a moment — quiet, almost invisible — when someone becomes more than just a person in your life.\n\nIt's not loud. It's not dramatic.\n\nIt's the way the world feels a little softer when they're near.\n\nAnd I think… you might know exactly what I mean.`,
};

const BRIDGE_1 = {
  id: "bridge1",
  type: "story",
  text: `There's something magical about the little things, isn't there?\n\nThe ones nobody else notices.\n\nBut you do. You always do.`,
};

const BRIDGE_2 = {
  id: "bridge2",
  type: "story",
  text: `You know what's rare?\n\nSomeone who makes the ordinary feel extraordinary.\n\nSomeone who turns a regular Tuesday into something you'll remember forever.`,
};

const BRIDGE_3 = {
  id: "bridge3",
  type: "story",
  text: `I've been thinking a lot lately.\n\nAbout you.\n\nAbout us.\n\nAbout the way my heart does that thing — you know the one —\nwhenever you're close.`,
};

const FINALE_BRIDGE_DEFAULT = {
  id: "finale_bridge",
  type: "story",
  text: `So here we are.\n\nAt the end of this little story.\n\nBut honestly?\n\nI think it might just be the beginning.`,
};

const QUESTION_POOL = [
  {
    id: "q_moment",
    question: "What does that moment look like?",
    story: "Close your eyes for a second. Think about a moment — any moment — when everything just felt… right.",
    options: ["A quiet evening, just us", "Laughing so hard it hurts", "An adventure we stumbled into", "A glance, a smile, a touch"],
  },
  {
    id: "q_day",
    question: "How do you want to spend it?",
    story: "Imagine it's a perfect day. No plans. No clocks. Just possibility.",
    options: ["Wrapped in blankets", "Chasing sunsets outside", "Cooking and making a mess", "Doing absolutely nothing"],
  },
  {
    id: "q_feeling",
    question: "Which one would you choose?",
    story: "If I could give you one thing — not a gift, not a place — but a feeling…",
    options: ["Being truly seen", "Knowing I'm in your corner", "A flutter you'll replay", "Peace of belonging"],
  },
  {
    id: "q_belief",
    question: "What would you believe?",
    story: "If someone told you that the best things in life aren't planned…",
    options: ["Love finds you unexpectedly", "Unplanned moments are best", "The heart knows first", "All of the above"],
  },
  {
    id: "q_song",
    question: "If us was a song, how would it sound?",
    story: "Music has a way of saying things words can't quite reach.",
    options: ["Soft and acoustic", "Upbeat and chaotic", "A slow, midnight jazz", "An epic movie soundtrack"],
  },
  {
    id: "q_adventure",
    question: "Where should we get lost together?",
    story: "The world is big, but sometimes the best direction is just 'go'.",
    options: ["A cabin in the woods", "Under neon city lights", "Somewhere by the ocean", "Nowhere specific, just driving"],
  },
  {
    id: "q_superpower",
    question: "What's your secret superpower?",
    story: "I've noticed something about you. Something you do effortlessly.",
    options: ["Making people feel safe", "Always knowing what to say", "Lighting up a room", "Finding joy in small things"],
  },
];

// ─── HELPERS ────────────────────────────────────────────────────────
function generateCode() {
  return Math.random().toString(36).slice(2, 9).toUpperCase();
}

// ─── FLOATING HEART ─────────────────────────────────────────────────
function FloatingHeart({ style, size = 18, opacity = 0.15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"
      style={{ ...style, color: "#e8607a", opacity }}>
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  );
}

// ─── TYPEWRITER ─────────────────────────────────────────────────────
function TypewriterText({ text, onComplete, delay = 18 }) {
  const [displayed, setDisplayed] = useState("");
  const indexRef = useRef(0);
  const timerRef = useRef(null);

  useEffect(() => {
    indexRef.current = 0;
    setDisplayed("");
    if (!text) return;
    const tick = () => {
      indexRef.current++;
      setDisplayed(text.slice(0, indexRef.current));
      if (indexRef.current < text.length) {
        timerRef.current = setTimeout(tick, delay);
      } else {
        onComplete && onComplete();
      }
    };
    timerRef.current = setTimeout(tick, delay);
    return () => clearTimeout(timerRef.current);
  }, [text]);

  return (
    <p style={{ whiteSpace: "pre-line", lineHeight: 1.9, fontSize: 17, color: "#5c4a5e", fontFamily: "'Playfair Display', serif", minHeight: 30, letterSpacing: 0.2 }}>
      {displayed}
      <span style={{ display: "inline-block", width: 2, height: 20, background: "#e8607a", marginLeft: 3, animation: "blink 1s step-end infinite", verticalAlign: "middle" }} />
    </p>
  );
}

// ─── TOAST ──────────────────────────────────────────────────────────
function Toast({ show, msg }) {
  return (
    <div style={{
      position: "fixed", top: 28, left: "50%",
      transform: show ? "translateX(-50%) translateY(0)" : "translateX(-50%) translateY(-80px)",
      transition: "transform 0.35s cubic-bezier(.34,1.56,.64,1)",
      background: "rgba(92,74,94,0.92)", color: "#fff",
      padding: "10px 26px", borderRadius: 30, fontSize: 14,
      fontFamily: "'Playfair Display', serif", letterSpacing: 0.5,
      zIndex: 999, pointerEvents: "none", boxShadow: "0 4px 18px rgba(0,0,0,0.18)",
    }}>
      {msg}
    </div>
  );
}

// ─── HEARTS BG HOOK ─────────────────────────────────────────────────
function useHearts() {
  const [hearts, setHearts] = useState([]);
  useEffect(() => {
    const spawn = () => setHearts(prev => [
      ...prev.slice(-14),
      { id: Date.now() + Math.random(), left: Math.random() * 100, size: 12 + Math.random() * 22, dur: 5 + Math.random() * 6, delay: Math.random() * 2, opacity: 0.07 + Math.random() * 0.18 }
    ]);
    spawn();
    const i = setInterval(spawn, 1200);
    return () => clearInterval(i);
  }, []);
  return hearts;
}

// ─── SHARED STYLES ──────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&display=swap');
  @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
  @keyframes floatUp { 0%{transform:translateY(0) rotate(0deg);opacity:var(--o)} 100%{transform:translateY(-110vh) rotate(360deg);opacity:0} }
  @keyframes fadeSlideUp { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.08)} }
  .opt-btn { background:rgba(255,255,255,0.72); border:1.5px solid rgba(232,96,122,0.25); color:#5c4a5e; padding:13px 20px; border-radius:40px; font-size:15px; font-family:'Playfair Display',serif; cursor:pointer; transition:all 0.28s ease; text-align:left; width:100%; }
  .opt-btn:hover { background:rgba(232,96,122,0.12); border-color:rgba(232,96,122,0.55); transform:translateY(-2px); box-shadow:0 4px 14px rgba(232,96,122,0.18); }
  .opt-btn.selected { background:linear-gradient(135deg,#fce4ec,#f8bbd0); border-color:#e8607a; color:#c2185b; box-shadow:0 4px 16px rgba(232,96,122,0.3); }
  .big-btn { padding:14px 36px; border-radius:40px; font-size:17px; font-family:'Playfair Display',serif; font-weight:600; cursor:pointer; border:none; transition:all 0.3s cubic-bezier(.34,1.56,.64,1); }
  .big-btn:hover { transform:translateY(-3px); }
  .big-btn:disabled { opacity:0.45; cursor:not-allowed; transform:none !important; }
  .big-btn-yes { background:linear-gradient(135deg,#e8607a,#ec407a); color:#fff; box-shadow:0 6px 20px rgba(232,96,122,0.4); }
  .big-btn-yes:hover:not(:disabled) { box-shadow:0 8px 28px rgba(232,96,122,0.55); }
  .big-btn-no { background:rgba(255,255,255,0.7); color:#8e6b7a; border:1.5px solid rgba(232,96,122,0.3) !important; }
  .big-btn-no:hover { background:rgba(255,255,255,0.9); }
  .input-field { width:100%; padding:13px 20px; border:1.5px solid rgba(232,96,122,0.3); border-radius:40px; font-size:16px; font-family:'Playfair Display',serif; color:#5c4a5e; background:rgba(255,255,255,0.75); outline:none; box-sizing:border-box; transition:border-color 0.3s; }
  .input-field:focus { border-color:#e8607a; }
  .input-field::placeholder { color:#b08ca0; }
  .progress-dot { width:8px; height:8px; border-radius:50%; background:#e0cccf; transition:all 0.3s; }
  .progress-dot.active { background:#e8607a; transform:scale(1.2); }
`;

// ─── PAGE SHELL ─────────────────────────────────────────────────────
function Shell({ hearts, children }) {
  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(160deg,#fff0f3 0%,#fce4ec 40%,#f3e5f5 70%,#ede7f6 100%)", fontFamily: "'Playfair Display', serif", position: "relative", overflow: "hidden" }}>
      <style>{CSS}</style>
      {hearts.map(h => (
        <div key={h.id} style={{ position: "fixed", left: `${h.left}%`, bottom: "-40px", "--o": h.opacity, animation: `floatUp ${h.dur}s linear ${h.delay}s forwards`, pointerEvents: "none", zIndex: 0 }}>
          <FloatingHeart size={h.size} opacity={h.opacity} />
        </div>
      ))}
      <div style={{ position: "relative", zIndex: 1, minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 22px" }}>
        {children}
      </div>
    </div>
  );
}

// ─── CARD ───────────────────────────────────────────────────────────
function Card({ children, style = {} }) {
  return (
    <div style={{ background: "rgba(255,255,255,0.82)", borderRadius: 24, padding: "32px 28px", boxShadow: "0 8px 32px rgba(194,24,91,0.1)", maxWidth: 480, width: "100%", ...style }}>
      {children}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  SCREENS
// ═══════════════════════════════════════════════════════════════════

// ── Landing ──
function Landing({ onCreate, onReceive, onCheck }) {
  return (
    <div style={{ textAlign: "center", maxWidth: 380, animation: "fadeSlideUp 0.5s ease" }}>
      <FloatingHeart size={48} opacity={0.22} style={{ marginBottom: 10 }} />
      <h1 style={{ fontSize: "clamp(30px,7vw,52px)", fontWeight: 600, color: "#c2185b", margin: "0 0 8px", letterSpacing: -0.5 }}>Will you be my Val?</h1>
      <p style={{ color: "#8e6b7a", fontSize: 17, margin: "0 0 40px", lineHeight: 1.6 }}>Create a personal, story-driven Valentine's experience and send it to someone special.</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <button className="big-btn big-btn-yes" onClick={onCreate} style={{ animation: "pulse 2.2s ease infinite" }}>💝 Create a Valentine</button>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="big-btn big-btn-no" onClick={onReceive} style={{ flex: 1, fontSize: 15 }}>I received one ✉️</button>
          <button className="big-btn big-btn-no" onClick={onCheck} style={{ flex: 1, fontSize: 15 }}>Check Reply 📬</button>
        </div>
      </div>
    </div>
  );
}

// ── Creator Wizard ──
function Creator({ onBack }) {
  const [step, setStep] = useState(1); // 1: names, 2: curation, 3: note, 4: result
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [selectedQs, setSelectedQs] = useState([]);
  const [note, setNote] = useState("");
  const [code, setCode] = useState("");
  const [toast, setToast] = useState({ show: false, msg: "" });
  const [saving, setSaving] = useState(false);

  const showToast = (msg) => { setToast({ show: true, msg }); setTimeout(() => setToast(t => ({ ...t, show: false })), 2200); };

  const toggleQuestion = (qId) => {
    setSelectedQs(prev => prev.includes(qId) ? prev.filter(id => id !== qId) : [...prev, qId]);
  };

  const handleGenerate = async () => {
    setSaving(true);
    const newCode = generateCode();
    try {
      const payload = {
        from: from.trim(),
        to: to.trim(),
        questionIds: selectedQs.length > 0 ? selectedQs.slice(0, 4) : ["q_moment", "q_day", "q_feeling", "q_belief"],
        customNote: note.trim()
      };
      await window.storage.set(`val:${newCode}`, JSON.stringify(payload), true);
      setCode(newCode);
      setStep(4);
    } catch (e) {
      showToast("Something went wrong, try again.");
    }
    setSaving(false);
  };

  const handleCopy = () => {
    const magicLink = `${window.location.origin}${window.location.pathname}?code=${code}`;
    navigator.clipboard.writeText(magicLink).then(() => showToast("✓ Magic link copied!"));
  };

  // wizard steps
  return (
    <div style={{ width: "100%", maxWidth: 440, animation: "fadeSlideUp 0.5s ease" }}>
      <Toast show={toast.show} msg={toast.msg} />
      
      {step < 4 && (
        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 24 }}>
          {[1, 2, 3].map(s => <div key={s} className={`progress-dot ${step >= s ? "active" : ""}`} />)}
        </div>
      )}

      {step === 1 && (
        <Card>
           <button onClick={onBack} style={{ position: "absolute", top: 22, left: 22, background: "none", border: "none", color: "#8e6b7a", fontSize: 13, cursor: "pointer" }}>← Back</button>
           <h2 style={{ fontSize: 24, color: "#c2185b", marginBottom: 20, textAlign: "center", fontWeight: 600 }}>Who is this for?</h2>
           <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
             <div>
               <label style={{ fontSize: 13, color: "#8e6b7a", marginBottom: 6, display: "block" }}>Your name</label>
               <input className="input-field" placeholder="e.g. Alex" value={from} onChange={e => setFrom(e.target.value)} />
             </div>
             <div>
               <label style={{ fontSize: 13, color: "#8e6b7a", marginBottom: 6, display: "block" }}>Their name</label>
               <input className="input-field" placeholder="e.g. Jordan" value={to} onChange={e => setTo(e.target.value)} />
             </div>
             <button className="big-btn big-btn-yes" onClick={() => setStep(2)} disabled={!from.trim() || !to.trim()} style={{ marginTop: 8 }}>Next: Curate Story →</button>
           </div>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <button onClick={() => setStep(1)} style={{ position: "absolute", top: 22, left: 22, background: "none", border: "none", color: "#8e6b7a", fontSize: 13, cursor: "pointer" }}>← Back</button>
          <h2 style={{ fontSize: 22, color: "#c2185b", marginBottom: 8, textAlign: "center", fontWeight: 600 }}>Pick the Vibe</h2>
          <p style={{ textAlign: "center", color: "#8e6b7a", fontSize: 14, marginBottom: 24 }}>Choose 4 questions to ask {to}.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 320, overflowY: "auto", paddingRight: 4 }}>
            {QUESTION_POOL.map(q => {
              const selected = selectedQs.includes(q.id);
              return (
                <div key={q.id} onClick={() => { if (!selected && selectedQs.length >= 4) return; toggleQuestion(q.id); }}
                  style={{
                    padding: "12px 16px", borderRadius: 16, border: `1.5px solid ${selected ? "#e8607a" : "rgba(232,96,122,0.15)"}`,
                    background: selected ? "rgba(255,235,238,0.5)" : "transparent", cursor: "pointer", transition: "all 0.2s"
                  }}>
                  <p style={{ margin: 0, fontSize: 14, color: "#5c4a5e", fontWeight: 500 }}>{q.question}</p>
                </div>
              );
            })}
          </div>
          <button className="big-btn big-btn-yes" onClick={() => setStep(3)} disabled={selectedQs.length < 1} style={{ marginTop: 20, width: "100%" }}>
            {selectedQs.length === 0 ? "Pick at least 1" : "Next: Personal Note →"}
          </button>
        </Card>
      )}

      {step === 3 && (
        <Card>
          <button onClick={() => setStep(2)} style={{ position: "absolute", top: 22, left: 22, background: "none", border: "none", color: "#8e6b7a", fontSize: 13, cursor: "pointer" }}>← Back</button>
          <h2 style={{ fontSize: 22, color: "#c2185b", marginBottom: 8, textAlign: "center", fontWeight: 600 }}>One Last Touch</h2>
          <p style={{ textAlign: "center", color: "#8e6b7a", fontSize: 14, marginBottom: 20 }}>Write a custom note for the finale (optional).</p>
          <textarea 
            className="input-field" 
            rows={5} 
            placeholder="e.g. You make every day better. I love you." 
            value={note} 
            onChange={e => setNote(e.target.value)} 
            style={{ borderRadius: 18, resize: "none", marginBottom: 20 }} 
          />
          <button className="big-btn big-btn-yes" onClick={handleGenerate} disabled={saving} style={{ width: "100%" }}>
            {saving ? "Creating…" : "Finish & Create 💝"}
          </button>
        </Card>
      )}

      {step === 4 && (
        <div style={{ textAlign: "center" }}>
          <div style={{ background: "rgba(255,255,255,0.78)", borderRadius: 22, padding: "28px 22px", boxShadow: "0 6px 24px rgba(194,24,91,0.1)" }}>
            <p style={{ fontSize: 14, color: "#8e6b7a", margin: "0 0 6px", fontStyle: "italic" }}>It's ready ✨</p>
            <p style={{ fontSize: 14, color: "#8e6b7a", margin: "0 0 16px", lineHeight: 1.5 }}>
              Send this to <strong style={{ color: "#c2185b" }}>{to}</strong>.
            </p>
            <div style={{ background: "#fce4ec", borderRadius: 14, padding: "14px 18px", textAlign: "center", marginBottom: 18, wordBreak: "break-all" }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: "#c2185b" }}>{window.location.origin}{window.location.pathname}?code={code}</span>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="big-btn big-btn-yes" onClick={handleCopy} style={{ flex: 1, padding: "11px 0", fontSize: 15 }}>Copy Link 📋</button>
              <button className="big-btn big-btn-no" onClick={() => {
                const magicLink = `${window.location.origin}${window.location.pathname}?code=${code}`;
                if (navigator.share) navigator.share({ title: "For you 💝", text: `I made something for you: ${magicLink}` });
                else handleCopy();
              }} style={{ flex: 1, padding: "11px 0", fontSize: 15 }}>Share ✉️</button>
            </div>
          </div>
          <button onClick={() => window.location.reload()} style={{ marginTop: 24, background: "none", border: "none", color: "#8e6b7a", fontSize: 14, cursor: "pointer", textDecoration: "underline" }}>Make another</button>
        </div>
      )}
    </div>
  );
}

// ── Check Status — enter code ──
function CheckStatus({ onBack }) {
  const [code, setCode] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCheck = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setError("");
    try {
      const result = await window.storage.get(`val:${code.trim().toUpperCase()}`, true);
      if (result && result.value) {
        setData(JSON.parse(result.value));
      } else {
        setError("Couldn't find a Valentine with that code.");
      }
    } catch {
      setError("Error checking status. Try again.");
    }
    setLoading(false);
  };

  if (data) {
    return (
      <div style={{ width: "100%", maxWidth: 440, animation: "fadeSlideUp 0.5s ease" }}>
         <button onClick={() => setData(null)} style={{ position: "absolute", top: 22, left: 22, background: "none", border: "none", color: "#8e6b7a", fontSize: 13, cursor: "pointer" }}>← Back</button>
         <Card>
           <h2 style={{ fontSize: 22, color: "#c2185b", marginBottom: 6, textAlign: "center", fontWeight: 600 }}>Status Report 📬</h2>
           <p style={{ textAlign: "center", color: "#8e6b7a", fontSize: 14, marginBottom: 24, fontStyle: "italic" }}>For {data.to} from {data.from}</p>
           
           {!data.finalAnswer ? (
             <div style={{ textAlign: "center", padding: "20px 0" }}>
               <p style={{ fontSize: 16, color: "#5c4a5e" }}>⏳ No reply yet.</p>
               <p style={{ fontSize: 14, color: "#8e6b7a", marginTop: 8 }}>They haven't finished the story or sent a response.</p>
             </div>
           ) : (
             <>
                <div style={{ background: data.finalAnswer.includes("Yes") ? "#fce4ec" : "#f5f5f5", borderRadius: 16, padding: "18px 22px", textAlign: "center", marginBottom: 20 }}>
                  <p style={{ fontSize: 13, color: "#8e6b7a", marginBottom: 6 }}>Their Answer</p>
                  <p style={{ fontSize: 24, fontWeight: 700, color: data.finalAnswer.includes("Yes") ? "#e91e63" : "#757575", margin: 0 }}>{data.finalAnswer}</p>
                  {data.whyText && <p style={{ fontSize: 14, color: "#5c4a5e", marginTop: 8, fontStyle: "italic" }}>"{data.whyText}"</p>}
                </div>
                
                <h3 style={{ fontSize: 16, color: "#c2185b", marginBottom: 12, marginTop: 24, fontWeight: 600 }}>Their Choices</h3>
                {data.questionIds && data.questionIds.map(qid => {
                   const q = QUESTION_POOL.find(i => i.id === qid);
                   const ans = data.answers ? data.answers[qid] : null;
                   if (!q || !ans) return null;
                   return (
                     <div key={qid} style={{ marginBottom: 14, borderBottom: "1px solid #fce4ec", paddingBottom: 8 }}>
                       <p style={{ fontSize: 13, color: "#8e6b7a", marginBottom: 4 }}>{q.question}</p>
                       <p style={{ fontSize: 15, color: "#5c4a5e", fontWeight: 500 }}>"{ans}"</p>
                     </div>
                   );
                })}
             </>
           )}
         </Card>
      </div>
    );
  }

  return (
    <div style={{ width: "100%", maxWidth: 380, textAlign: "center", animation: "fadeSlideUp 0.5s ease" }}>
      <button onClick={onBack} style={{ position: "absolute", top: 22, left: 22, background: "none", border: "none", color: "#8e6b7a", fontSize: 15, cursor: "pointer", fontFamily: "inherit" }}>← Back</button>
      <h2 style={{ fontSize: 26, color: "#c2185b", margin: "0 0 8px", fontWeight: 600 }}>Did they say yes?</h2>
      <p style={{ color: "#8e6b7a", fontSize: 15, margin: "0 0 24px" }}>Enter the code you sent to check.</p>
      <input
        className="input-field"
        placeholder="Enter code…"
        value={code}
        onChange={e => { setCode(e.target.value); setError(""); }}
        onKeyDown={e => e.key === "Enter" && handleCheck()}
        style={{ textAlign: "center", fontSize: 22, letterSpacing: 6, fontWeight: 600, marginBottom: 14 }}
      />
      {error && <p style={{ color: "#e8607a", fontSize: 14, margin: "0 0 12px", fontStyle: "italic" }}>{error}</p>}
      <button className="big-btn big-btn-yes" onClick={handleCheck} disabled={!code.trim() || loading} style={{ width: "100%" }}>
        {loading ? "Checking…" : "Check Status 📬"}
      </button>
    </div>
  );
}

// ── Receiver — enter code ──
function CodeEntry({ onBack, onStart }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setError("");
    try {
      const result = await window.storage.get(`val:${code.trim().toUpperCase()}`, true);
      if (result && result.value) {
        onStart(JSON.parse(result.value), code.trim().toUpperCase()); // Pass code too
      } else {
        setError("Hmm, that code doesn't seem right. Double-check and try again.");
      }
    } catch {
      setError("Hmm, that code doesn't seem right. Double-check and try again.");
    }
    setLoading(false);
  };

  return (
    <div style={{ width: "100%", maxWidth: 380, textAlign: "center", animation: "fadeSlideUp 0.5s ease" }}>
      <button onClick={onBack} style={{ position: "absolute", top: 22, left: 22, background: "none", border: "none", color: "#8e6b7a", fontSize: 15, cursor: "pointer", fontFamily: "inherit" }}>← Back</button>
      <FloatingHeart size={44} opacity={0.2} style={{ marginBottom: 12 }} />
      <h2 style={{ fontSize: 26, color: "#c2185b", margin: "0 0 8px", fontWeight: 600 }}>Something special is waiting…</h2>
      <p style={{ color: "#8e6b7a", fontSize: 15, margin: "0 0 24px", lineHeight: 1.6 }}>Enter the code someone sent you</p>
      <input
        className="input-field"
        placeholder="Enter code…"
        value={code}
        onChange={e => { setCode(e.target.value); setError(""); }}
        onKeyDown={e => e.key === "Enter" && handleSubmit()}
        style={{ textAlign: "center", fontSize: 22, letterSpacing: 6, fontWeight: 600, marginBottom: 14 }}
      />
      {error && <p style={{ color: "#e8607a", fontSize: 14, margin: "0 0 12px", fontStyle: "italic" }}>{error}</p>}
      <button className="big-btn big-btn-yes" onClick={handleSubmit} disabled={!code.trim() || loading} style={{ width: "100%" }}>
        {loading ? "Checking…" : "Open it 💝"}
      </button>
    </div>
  );
}

// ── Story experience ──
function Story({ data, code }) {
  const { from: senderName, to: recipientName, questionIds = [], customNote } = data;
  
  // Construct story beats dynamically
  const [beats, setBeats] = useState([]);
  
  useEffect(() => {
    const selectedQuestionBeats = questionIds.map(id => QUESTION_POOL.find(q => q.id === id)).filter(Boolean).map(q => ({...q, type: "question"}));
    
    // Interleave bridges. If we have 4 questions: Q1, Bridge1, Q2, Bridge2, Q3, Bridge3, Q4
    const newBeats = [INTRO_BEAT];
    
    if (selectedQuestionBeats[0]) newBeats.push(selectedQuestionBeats[0]);
    newBeats.push(BRIDGE_1);
    
    if (selectedQuestionBeats[1]) newBeats.push(selectedQuestionBeats[1]);
    newBeats.push(BRIDGE_2);
    
    if (selectedQuestionBeats[2]) newBeats.push(selectedQuestionBeats[2]);
    newBeats.push(BRIDGE_3);
    
    // Add remaining questions directly if any (e.g. Q4+)
    selectedQuestionBeats.slice(3).forEach(q => newBeats.push(q));
    
    const finale = { ...FINALE_BRIDGE_DEFAULT };
    if (customNote) {
      finale.text = customNote; // Override default finale text
    }
    newBeats.push(finale);
    
    setBeats(newBeats);
  }, [questionIds, customNote]);

  const [beatIdx, setBeatIdx] = useState(0);
  const [typingDone, setTypingDone] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [answers, setAnswers] = useState({});
  const [phase, setPhase] = useState("story"); // story | val | why | summary
  const [finalAnswer, setFinalAnswer] = useState(null);
  const [whyText, setWhyText] = useState("");

  const beat = beats[beatIdx];

  const persistResults = async (finalAns, whyReason, finalAnswers) => {
      // Save results back to storage
      if (!code) return;
      try {
          const updatedData = { ...data, answers: finalAnswers, finalAnswer: finalAns, whyText: whyReason, respondedAt: new Date().toISOString() };
          // We assume we can overwrite. In a real DB we'd patch.
          await window.storage.set(`val:${code}`, JSON.stringify(updatedData));
      } catch (e) {
          console.error("Failed to save response", e);
      }
  };

  const advance = useCallback(() => {
    setSelectedAnswer(null);
    setTypingDone(false);
    if (beatIdx + 1 >= beats.length) {
      setPhase("val");
    } else {
      setBeatIdx(b => b + 1);
    }
  }, [beatIdx, beats.length]);

  const handleQuestionAnswer = (id, answer) => {
    setSelectedAnswer(answer);
    setAnswers(prev => ({ ...prev, [id]: answer }));
    setTimeout(() => advance(), 650);
  };

  // ── story phase ──
  if (phase === "story" && beat) {
    return (
      <div style={{ width: "100%", maxWidth: 480 }}>
        <Card key={`beat-${beatIdx}`}>
          {beat.id === "finale_bridge" && customNote && (
            <p style={{ fontSize: 13, color: "#8e6b7a", margin: "0 0 12px", fontStyle: "italic", textAlign: "center", animation: "fadeSlideUp 0.6s ease" }}>
              Special words from {senderName} to you
            </p>
          )}
          <TypewriterText key={`tw-${beatIdx}`} text={beat.type === "question" ? beat.story : beat.text} onComplete={() => setTypingDone(true)} />

          {typingDone && beat.type === "story" && (
            <div style={{ textAlign: "center", marginTop: 24, animation: "fadeSlideUp 0.4s ease" }}>
              <button className="big-btn big-btn-yes" onClick={advance} style={{ padding: "11px 32px", fontSize: 15 }}>Continue…</button>
            </div>
          )}

          {typingDone && beat.type === "question" && (
            <div style={{ marginTop: 22, animation: "fadeSlideUp 0.4s ease" }}>
              <p style={{ fontSize: 17, color: "#c2185b", fontWeight: 600, marginBottom: 16, textAlign: "center" }}>{beat.question}</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {beat.options.map((opt, i) => (
                  <button key={i} className={`opt-btn ${selectedAnswer === opt ? "selected" : ""}`} onClick={() => handleQuestionAnswer(beat.id, opt)} disabled={!!selectedAnswer}>{opt}</button>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    );
  }

  // ── the big question ──
  if (phase === "val") {
    return (
      <div style={{ textAlign: "center", maxWidth: 440, animation: "fadeSlideUp 0.55s ease" }}>
        <FloatingHeart size={56} opacity={0.3} style={{ display: "inline-block", animation: "pulse 1.6s ease infinite", marginBottom: 18 }} />
        <Card style={{ padding: "40px 30px" }}>
          <p style={{ fontSize: 15, color: "#8e6b7a", margin: "0 0 10px", fontStyle: "italic" }}>{senderName} has something to ask you…</p>
          <h1 style={{ fontSize: "clamp(26px,6vw,38px)", color: "#c2185b", margin: "0 0 28px", fontWeight: 600, lineHeight: 1.2 }}>Will you be<br />my Val?</h1>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="big-btn big-btn-yes" onClick={() => { 
                const ans = "Yes 💝";
                setFinalAnswer(ans); 
                persistResults(ans, "", answers);
                setPhase("summary"); 
            }} style={{ minWidth: 140 }}>Yes 💝</button>
            <button className="big-btn big-btn-no" onClick={() => setPhase("why")} style={{ minWidth: 140 }}>No</button>
          </div>
        </Card>
      </div>
    );
  }

  // ── why no ──
  if (phase === "why") {
    return (
      <div style={{ textAlign: "center", maxWidth: 440, animation: "fadeSlideUp 0.55s ease" }}>
        <Card style={{ padding: "38px 28px" }}>
          <h2 style={{ fontSize: 24, color: "#c2185b", margin: "0 0 8px", fontWeight: 600 }}>Oh… okay 🥺</h2>
          <p style={{ fontSize: 15, color: "#8e6b7a", margin: "0 0 20px", lineHeight: 1.5 }}>Can you help {senderName} understand why?</p>
          <textarea className="input-field" rows={3} placeholder="Share your thoughts…" value={whyText} onChange={e => setWhyText(e.target.value)} style={{ borderRadius: 18, resize: "none", padding: "14px 18px", marginBottom: 16 }} />
          <button className="big-btn big-btn-yes" onClick={() => {
              const ans = "No";
              persistResults(ans, whyText, answers);
              setPhase("summary");
          }} disabled={!whyText.trim()} style={{ width: "100%" }}>Send</button>
        </Card>
      </div>
    );
  }

  // ── summary ──
  if (phase === "summary") {
    return (
      <div style={{ width: "100%", maxWidth: 480, animation: "fadeSlideUp 0.55s ease" }}>
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <FloatingHeart size={48} opacity={0.25} style={{ display: "inline-block", animation: "pulse 2s ease infinite" }} />
          <h2 style={{ fontSize: 26, color: "#c2185b", margin: "10px 0 4px", fontWeight: 600 }}>{finalAnswer && finalAnswer.includes("Yes") ? "💝 Yes!!" : "Thank you…"}</h2>
          <p style={{ color: "#8e6b7a", fontSize: 15, margin: 0 }}>Here's a look at your journey</p>
        </div>

        <Card style={{ padding: "28px 24px" }}>
          {beats.filter(b => b.type === "question").map(b => (
            <div key={b.id} style={{ borderBottom: "1px solid #f3dce3", paddingBottom: 16, marginBottom: 16 }}>
              <p style={{ fontSize: 14, color: "#8e6b7a", margin: "0 0 4px", fontStyle: "italic" }}>{b.question}</p>
              <p style={{ fontSize: 15, color: "#5c4a5e", margin: 0, fontWeight: 600 }}>"{answers[b.id] || "—"}"</p>
            </div>
          ))}
          <div style={{ paddingBottom: 4 }}>
            <p style={{ fontSize: 14, color: "#8e6b7a", margin: "0 0 4px", fontStyle: "italic" }}>Will you be my Val?</p>
            <p style={{ fontSize: 15, color: "#5c4a5e", margin: 0, fontWeight: 600 }}>{finalAnswer || "No"}</p>
            {whyText && <p style={{ fontSize: 14, color: "#8e6b7a", margin: "8px 0 0", fontStyle: "italic" }}>Reason: "{whyText}"</p>}
          </div>
        </Card>

        <p style={{ textAlign: "center", color: "#b08ca0", fontSize: 13, marginTop: 22, fontStyle: "italic" }}>
          {finalAnswer ? `${senderName} is going to be so happy 💝` : `${senderName} will see your message.`}
        </p>
      </div>
    );
  }

  return null;
}

// ═══════════════════════════════════════════════════════════════════
//  ROOT (updated for CheckStatus)
// ═══════════════════════════════════════════════════════════════════
export default function App() {
  const hearts = useHearts();
  // screen: "landing" | "creator" | "code" | "story" | "check"
  const [screen, setScreen] = useState("landing");
  const [storyData, setStoryData] = useState(null);
  const [currentCode, setCurrentCode] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    if (code) {
      const fetchValentine = async () => {
        try {
          const result = await window.storage.get(`val:${code.toUpperCase()}`, true);
          if (result && result.value) {
            setStoryData(JSON.parse(result.value));
            setCurrentCode(code.toUpperCase());
            setScreen("story");
          }
        } catch (e) {
          console.error("Failed to fetch valentine from URL code", e);
        }
      };
      fetchValentine();
    }
  }, []);

  const startStory = (data, code) => {
    setStoryData(data);
    setCurrentCode(code);
    setScreen("story");
  };

  return (
    <Shell hearts={hearts}>
      {screen === "landing" && <Landing onCreate={() => setScreen("creator")} onReceive={() => setScreen("code")} onCheck={() => setScreen("check")} />}
      {screen === "creator" && <Creator onBack={() => setScreen("landing")} />}
      {screen === "code" && <CodeEntry onBack={() => setScreen("landing")} onStart={startStory} />}
      {screen === "check" && <CheckStatus onBack={() => setScreen("landing")} />}
      {screen === "story" && storyData && <Story data={storyData} code={currentCode} />}
    </Shell>
  );
}
