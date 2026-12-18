import React, { useEffect, useRef, useState } from "react";
import SendIcon from "@mui/icons-material/Send";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import CloseIcon from "@mui/icons-material/Close";
import RefreshIcon from "@mui/icons-material/Refresh";
import { holdings, watchlist } from "../data/data";
import "./Chatbot.css";

const welcomeMessage = {
  text: "Welcome! I can explain this demo watchlist, surface the top mover, summarize your portfolio, or help you think through risk. The figures shown here are simulated—not live market data or investment advice.",
  isBot: true,
};

const quickPrompts = ["Market summary", "Top mover today", "How is my portfolio?", "Tell me about RELIANCE"];
const currency = (value) => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const changeValue = (stock) => Number.parseFloat(stock.percent || "0");

const getAssistantReply = (question) => {
  const query = question.toLowerCase().trim();
  const matchedStock = watchlist.find((stock) => query.includes(stock.name.toLowerCase()));

  if (matchedStock) {
    const direction = matchedStock.isDown ? "down" : "up";
    return `${matchedStock.name} is shown at ${currency(matchedStock.price)}, ${direction} ${matchedStock.percent} in this demo watchlist. Before acting, compare its earnings, debt, valuation, sector outlook, and your own risk tolerance.`;
  }

  if (query.includes("market") || query.includes("summary") || query.includes("watchlist")) {
    const gainers = watchlist.filter((stock) => !stock.isDown);
    const decliners = watchlist.filter((stock) => stock.isDown);
    const leader = [...watchlist].sort((a, b) => changeValue(b) - changeValue(a))[0];
    const laggard = [...watchlist].sort((a, b) => changeValue(a) - changeValue(b))[0];
    return `Demo market summary: ${gainers.length} gainers and ${decliners.length} decliners in your watchlist. ${leader.name} leads at ${leader.percent}; ${laggard.name} is the weakest at ${laggard.percent}. Use this only as a starting point—daily moves alone do not make a buy or sell signal.`;
  }

  if (query.includes("top mover") || query.includes("gainer") || query.includes("momentum") || query.includes("high profit")) {
    const leader = [...watchlist].sort((a, b) => changeValue(b) - changeValue(a))[0];
    return `${leader.name} is the top simulated mover today at ${leader.percent}, trading near ${currency(leader.price)}. Momentum can reverse quickly; check volume, company news, and your stop-loss or position-size plan before trading.`;
  }

  if (query.includes("portfolio") || query.includes("holding") || query.includes("diversif")) {
    const invested = holdings.reduce((sum, item) => sum + item.qty * item.avg, 0);
    const current = holdings.reduce((sum, item) => sum + item.qty * item.price, 0);
    const pnl = current - invested;
    const positive = holdings.filter((item) => !item.isLoss).length;
    return `Your demo portfolio is valued near ${currency(current)} against ${currency(invested)} invested, a ${pnl >= 0 ? "gain" : "loss"} of ${currency(Math.abs(pnl))}. ${positive} of ${holdings.length} holdings are positive. Review sector concentration and position sizing—not just the total return.`;
  }

  if (query.includes("buy") || query.includes("sell") || query.includes("invest") || query.includes("safe") || query.includes("risk")) {
    return "I can help you research, but I cannot recommend a trade. A sensible checklist is: define your time horizon, assess downside you can afford, read recent results and news, avoid concentrating too much in one stock, and decide an exit plan before entering.";
  }

  if (query.includes("hello") || query.includes("hi") || query.includes("help")) {
    return "Try a quick question such as “Market summary”, “Top mover today”, “How is my portfolio?”, or “Tell me about TCS”.";
  }

  return "I can currently help with this demo's watchlist, stock snapshots, market summary, portfolio overview, and risk checklist. Try one of the suggested prompts below.";
};

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([welcomeMessage]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen, isTyping]);

  const sendMessage = (message = input) => {
    const userMessage = message.trim();
    if (!userMessage || isTyping) return;
    setMessages((previous) => [...previous, { text: userMessage, isBot: false }]);
    setInput("");
    setIsTyping(true);
    window.setTimeout(() => {
      setMessages((previous) => [...previous, { text: getAssistantReply(userMessage), isBot: true }]);
      setIsTyping(false);
    }, 550);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  const resetConversation = () => {
    setMessages([welcomeMessage]);
    setInput("");
    setIsTyping(false);
  };

  return (
    <div className="chatbot-container">
      {isOpen && (
        <section className="chatbot-window" aria-label="AI trading assistant">
          <header className="chatbot-header">
            <div>
              <h3><span className="status-dot" /> AI Assistant</h3>
              <p>Demo market insights</p>
            </div>
            <div className="chat-header-actions">
              <button className="reset-btn" onClick={resetConversation} title="Reset conversation" type="button"><RefreshIcon fontSize="small" /></button>
              <button className="close-btn" onClick={() => setIsOpen(false)} aria-label="Close assistant" type="button"><CloseIcon /></button>
            </div>
          </header>
          <div className="chatbot-messages" aria-live="polite">
            {messages.map((message, index) => <div key={`${message.text}-${index}`} className={`message ${message.isBot ? "bot" : "user"}`}>{message.text}</div>)}
            {isTyping && <div className="message bot typing-indicator"><span /><span /><span /></div>}
            <div ref={messagesEndRef} />
          </div>
          <div className="quick-prompts" aria-label="Suggested questions">
            {quickPrompts.map((prompt) => <button key={prompt} onClick={() => sendMessage(prompt)} disabled={isTyping} type="button">{prompt}</button>)}
          </div>
          <div className="chatbot-input-area">
            <input type="text" value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={handleKeyDown} placeholder="Ask about your demo portfolio..." aria-label="Ask the AI assistant" autoComplete="off" />
            <button onClick={() => sendMessage()} disabled={!input.trim() || isTyping} aria-label="Send message" type="button"><SendIcon fontSize="small" /></button>
          </div>
        </section>
      )}
      {!isOpen && <button className="chatbot-button" onClick={() => setIsOpen(true)} aria-label="Open AI assistant" type="button"><ChatBubbleOutlineIcon fontSize="large" /></button>}
    </div>
  );
};

export default Chatbot;
