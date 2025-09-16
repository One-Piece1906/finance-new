import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement);

const Chat = () => {
  const [chatHistory, setChatHistory] = useState([
    {
      sender: "bot",
      message: "👋 Hi! Welcome to your personal finance assistant! 💰",
      options: [],
    },
  ]);
  const [userInput, setUserInput] = useState("");
  const [profileStep, setProfileStep] = useState("name");
  const [profile, setProfile] = useState({
    name: "",
    ageRange: "",
    incomeRange: "",
    goal: "",
    customGoal: "",
  });
  const [loading, setLoading] = useState(false);
  const [botTyping, setBotTyping] = useState(false);
  const chatEndRef = useRef(null);

  // stock-like graph state
  const [prices, setPrices] = useState([100]); // starting price

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  // simulate stock random walk
  useEffect(() => {
    const interval = setInterval(() => {
      setPrices((prev) => {
        const last = prev[prev.length - 1] || 100;
        const change = (Math.random() - 0.5) * 2; // -1 to +1
        const next = Math.max(50, last + change); // floor at 50
        return [...prev.slice(-49), next]; // keep last 50 points
      });
    }, 800);
    return () => clearInterval(interval);
  }, []);

  // chart data
  const graphData = {
    labels: prices.map((_, i) => i),
    datasets: [
      {
        data: prices,
        borderColor:
          prices[prices.length - 1] >= prices[0]
            ? "rgba(0,200,83,0.9)" // green uptrend
            : "rgba(244,67,54,0.9)", // red downtrend
        borderWidth: 2,
        fill: false,
        tension: 0.25,
        pointRadius: 0,
      },
    ],
  };
  const graphOptions = {
    responsive: true,
    animation: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { display: false },
      y: { display: false },
    },
    elements: {
      line: {
        borderJoinStyle: "round",
        shadowColor: "rgba(0,0,0,0.5)",
        shadowBlur: 10,
      },
    },
  };

  // bot typing effect
  const addBotMessage = (message, options = []) => {
    setBotTyping(true);
    let index = 0;
    const newBotMessage = { sender: "bot", message: "", options };
    setChatHistory((prev) => [...prev, newBotMessage]);

    const interval = setInterval(() => {
      index++;
      setChatHistory((prev) => {
        const updated = [...prev];
        updated[updated.length - 1].message = message.slice(0, index);
        return updated;
      });
      if (index >= message.length) {
        clearInterval(interval);
        setBotTyping(false);
      }
    }, 20);
  };

  const addUserMessage = (message) => {
    setChatHistory((prev) => [...prev, { sender: "user", message }]);
  };

  const handleSubmit = () => {
    if (!userInput.trim() || botTyping) return;
    addUserMessage(userInput);

    if (profileStep === "name") {
      setProfile({ ...profile, name: userInput });
      setProfileStep("age");
      addBotMessage("Nice to meet you! 😃 What is your age range?", [
        "18-25",
        "26-35",
        "36-45",
        "46-60",
        "60+",
      ]);
    } else if (profileStep === "customGoal") {
      setProfile({ ...profile, goal: userInput });
      setProfileStep("query");
      addBotMessage("Awesome! 🚀 Now, ask me your financial question.");
    }

    setUserInput("");
  };

  const handleOptionClick = (option) => {
    if (botTyping) return;
    addUserMessage(option);

    if (profileStep === "age") {
      setProfile({ ...profile, ageRange: option });
      setProfileStep("income");
      addBotMessage("Great! 💵 What is your monthly income range?", [
        "0-20,000",
        "20,001-50,000",
        "50,001-1,00,000",
        "1,00,001-2,00,000",
        "2,00,000+",
      ]);
    } else if (profileStep === "income") {
      setProfile({ ...profile, incomeRange: option });
      setProfileStep("goal");
      addBotMessage("What is your primary financial goal? 🎯", [
        "Save money",
        "Invest in stocks",
        "Buy property",
        "Plan retirement",
        "Other",
      ]);
    } else if (profileStep === "goal") {
      if (option === "Other") {
        setProfileStep("customGoal");
        addBotMessage("Please type your goal ✏️:");
      } else {
        setProfile({ ...profile, goal: option });
        setProfileStep("query");
        addBotMessage("Awesome! ✅ Now, ask me your financial question.");
      }
    }
  };

  const sendQuery = async () => {
    if (!userInput.trim() || botTyping) return;
    addUserMessage(userInput);
    setLoading(true);

    try {
      const res = await axios.post("http://127.0.0.1:8000/chat", {
        query: userInput,
        profile,
      });
      let answer = res.data.answer;
      if (answer.toLowerCase().includes("investment")) answer += " 📈";
      else if (answer.toLowerCase().includes("saving")) answer += " 💰";
      else answer += " 📝";
      addBotMessage(answer);
    } catch (err) {
      addBotMessage("Error connecting to backend ❌.");
    }
    setUserInput("");
    setLoading(false);
  };

  const styles = {
    container: {
      maxWidth: "700px",
      margin: "40px auto",
      borderRadius: "15px",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      display: "flex",
      flexDirection: "column",
      height: "90vh",
      overflow: "hidden",
      position: "relative",
      backgroundColor: "rgba(245, 91, 91, 0.85)",
      backdropFilter: "blur(6px)",
    },
    header: {
      background: "#ffca28",
      padding: "15px 20px",
      color: "#1a237e",
      fontSize: "22px",
      fontWeight: "600",
      borderTopLeftRadius: "15px",
      borderTopRightRadius: "15px",
    },
    chatBox: {
      flex: 1,
      padding: "20px",
      overflowY: "auto",
      display: "flex",
      flexDirection: "column",
      gap: "10px",
    },
    messageBot: {
      alignSelf: "flex-start",
      padding: "12px 18px",
      borderRadius: "20px",
      backgroundColor: "#ffeb3b",
      color: "#000",
      maxWidth: "70%",
    },
    messageUser: {
      alignSelf: "flex-end",
      padding: "12px 18px",
      borderRadius: "20px",
      backgroundColor: "#1e88e5",
      color: "#fff",
      maxWidth: "70%",
    },
    option: {
      padding: "8px 14px",
      borderRadius: "18px",
      backgroundColor: "#f48fb1",
      margin: "5px 0",
      cursor: "pointer",
      display: "inline-block",
      color: "#fff",
      fontWeight: "500",
    },
    inputContainer: {
      padding: "15px 20px",
      display: "flex",
      gap: "10px",
      borderTop: "1px solid #ddd",
      backgroundColor: "#fff",
    },
    input: {
      flex: 1,
      padding: "12px 18px",
      borderRadius: "25px",
      border: "1px solid #ccc",
      outline: "none",
      fontSize: "15px",
    },
    button: {
      padding: "12px 20px",
      borderRadius: "25px",
      border: "none",
      backgroundColor: "#ffca28",
      color: "#1a237e",
      cursor: "pointer",
      fontWeight: "600",
      fontSize: "15px",
    },
    typing: {
      fontStyle: "italic",
      color: "#888",
      display: "flex",
      gap: "4px",
      alignItems: "center",
    },
    dot: {
      width: "6px",
      height: "6px",
      borderRadius: "50%",
      backgroundColor: "#888",
      animation: "bounce 1.2s infinite ease-in-out",
    },
  };

  return (
    <div style={{ position: "relative" }}>
      {/* Stock-like background graph */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          zIndex: -1,
          opacity: 0.3,
        }}
      >
        <Line data={graphData} options={graphOptions} />
      </div>

      {/* Chat container */}
      <div style={styles.container}>
        <div style={styles.header}>💬 FinPal</div>

        <div style={styles.chatBox}>
          {chatHistory.map((c, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column" }}>
              <div
                style={
                  c.sender === "bot" ? styles.messageBot : styles.messageUser
                }
              >
                {c.message}
              </div>
              {c.options && c.options.length > 0 && (
                <div
                  style={{
                    marginTop: "5px",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  {c.options.map((opt) => (
                    <div
                      key={opt}
                      onClick={() => handleOptionClick(opt)}
                      style={styles.option}
                    >
                      {opt}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          {botTyping && (
            <div style={styles.typing}>
              Bot is typing
              <span style={{ ...styles.dot, animationDelay: "0s" }} />
              <span style={{ ...styles.dot, animationDelay: "0.2s" }} />
              <span style={{ ...styles.dot, animationDelay: "0.4s" }} />
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {(profileStep === "name" ||
          profileStep === "customGoal" ||
          profileStep === "query") && (
          <div style={styles.inputContainer}>
            <input
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder={
                profileStep === "name"
                  ? "Enter your name"
                  : profileStep === "customGoal"
                  ? "Type your goal..."
                  : "Type your question..."
              }
              style={styles.input}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !loading && userInput.trim() !== "") {
                  if (profileStep === "query") sendQuery();
                  else handleSubmit();
                }
              }}
              disabled={botTyping}
            />
            <button
              onClick={profileStep === "query" ? sendQuery : handleSubmit}
              disabled={loading || !userInput || botTyping}
              style={styles.button}
            >
              {loading ? "Loading..." : "Send"}
            </button>
          </div>
        )}

        <style>
          {`
            @keyframes bounce {
              0%, 80%, 100% { transform: scale(0); }
              40% { transform: scale(1); }
            }
          `}
        </style>
      </div>
    </div>
  );
};

export default Chat;
