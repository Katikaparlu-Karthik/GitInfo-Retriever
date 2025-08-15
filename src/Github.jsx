import React, { useState, useRef, useEffect } from "react";
import axios from "axios";

// The main component for the GitHub Chatbot
const Github = () => {
  // State to hold all chat messages
  const [messages, setMessages] = useState([
    { text: "Hello! What's your name?", sender: "bot" },
  ]);
  // State for the user's input in the text box
  const [input, setInput] = useState("");
  // State to show a "bot is typing" message
  const [isTyping, setIsTyping] = useState(false);
  // State to store the user's name after the first message
  const [userName, setUserName] = useState("");

  // A ref to keep the chat scrolled to the bottom
  const chatContainerRef = useRef(null);

  // useEffect to automatically scroll to the bottom when new messages are added
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Function to handle sending a message
  const sendMessage = async () => {
    // Prevent sending empty messages
    if (!input.trim()) return;

    // Create the user message object and add it to the messages state
    const userMessage = { text: input, sender: "user" };
    setMessages((prev) => [...prev, userMessage]);
    
    // Clear the input field immediately
    setInput("");

    // Show the "bot is typing" indicator
    setIsTyping(true);

    // Check if we're asking for the user's name or a GitHub username
    if (!userName) {
      // First message, set the user's name
      setUserName(input);
      // Simulate a small delay before the bot's response
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          { text: `Nice to meet you, ${input}! Would you like to check a GitHub profile? Enter a username.`, sender: "bot" },
        ]);
        setIsTyping(false);
      }, 1000);
    } else {
      // Subsequent messages, fetch the GitHub profile
      await fetchGitHubProfile(input);
    }
  };

  // Function to fetch GitHub profile data
  const fetchGitHubProfile = async (username) => {
    // The GitHub API URL
    const API_URL = `https://api.github.com/users/${username}`;
    
    try {
      // Use axios to make the API request
      const response = await axios.get(API_URL);
      if (response.status === 200) {
        // Destructure the required data from the response
        // This line was fixed: `pubreclic_repos` was changed to `public_repos`
        const { id, login, name, bio, public_repos, followers, html_url, avatar_url } = response.data;

        // Construct the bot's response with rich text
        const botMessage = {
          sender: "bot",
          text: `🆔 **ID**: ${id}\n👤 **Name**: ${name || "N/A"}\n📛 **Username**: ${login}\n📝 **Bio**: ${bio || "No bio available"}\n📂 **Public Repos**: ${public_repos}\n👥 **Followers**: ${followers}\n🔗 **Profile**: [GitHub Profile](${html_url})`,
          image: avatar_url,
        };

        // Add the bot's message to the chat
        setMessages((prev) => [...prev, botMessage]);
      }
    } catch (error) {
      // Handle the case where the user is not found
      setMessages((prev) => [
        ...prev,
        { text: "❌ User not found. Please enter a valid GitHub username.", sender: "bot" },
      ]);
    } finally {
      // Hide the "bot is typing" indicator
      setIsTyping(false);
    }
  };
  
  // Helper function to render a message with basic markdown for bolding and links
  const renderMessage = (text) => {
    // Split the text by newlines to render multiple paragraphs
    return text.split('\n').map((line, i) => {
      // Regex to find links in the format [Text](URL)
      const linkRegex = /\[(.*?)\]\((.*?)\)/g;
      // Split the line by the link regex to process parts with and without links
      const parts = line.split(linkRegex);

      return (
        <p key={i} className="my-1">
          {parts.map((part, partIndex) => {
            // If the part is a URL (at an odd index), create a link
            if (partIndex % 3 === 2) {
              const url = parts[partIndex];
              const linkText = parts[partIndex - 1];
              return (
                <a 
                  key={partIndex} 
                  href={url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-blue-600 hover:underline"
                >
                  {linkText}
                </a>
              );
            }
            // Replace bold markdown with bolded text
            const boldRegex = /\*\*(.*?)\*\*/g;
            const boldParts = part.split(boldRegex);

            return boldParts.map((boldPart, boldIndex) => {
              if (boldIndex % 2 === 1) {
                return <strong key={boldIndex}>{boldPart}</strong>;
              }
              return boldPart;
            });
          })}
        </p>
      );
    });
  };

  return (
    <div className="flex flex-col items-center h-screen bg-gray-100 p-4 font-sans">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-2xl p-6 flex flex-col h-full md:h-5/6">
        <h2 className="text-2xl font-bold text-center text-gray-800 border-b pb-4 mb-4">
          GitHub Profile Chatbot
        </h2>
        {/* Chat messages container */}
        <div 
          ref={chatContainerRef} 
          className="flex-1 overflow-y-auto p-2 space-y-4"
        >
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${
                msg.sender === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`flex items-start gap-2 p-3 rounded-2xl max-w-xs md:max-w-md ${
                  msg.sender === "user"
                    ? "bg-blue-500 text-white self-end rounded-br-none"
                    : "bg-gray-200 text-gray-800 self-start rounded-bl-none"
                } shadow-sm transition-all duration-300 ease-in-out`}
              >
                {/* Display avatar for bot messages */}
                {msg.sender === "bot" && msg.image && (
                  <img
                    src={msg.image}
                    alt="GitHub Profile"
                    className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-md"
                    // Add a fallback for broken images
                    onError={(e) => {
                      e.target.onerror = null; 
                      e.target.src="https://placehold.co/40x40/cccccc/333333?text=?"
                    }}
                  />
                )}
                {/* Render the message text */}
                <div className="text-sm leading-relaxed">
                  {renderMessage(msg.text)}
                </div>
              </div>
            </div>
          ))}
          {/* Typing indicator */}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-gray-200 text-gray-500 italic p-3 rounded-2xl max-w-xs md:max-w-md rounded-bl-none shadow-sm">
                Bot is typing...
              </div>
            </div>
          )}
        </div>
        
        {/* Input and send button */}
        <div className="flex p-4 border-t-2 border-gray-100 mt-4">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type a GitHub username or your name..."
            className="flex-1 p-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
          />
          <button
            onClick={sendMessage}
            className="ml-3 bg-blue-500 text-white font-semibold px-6 py-3 rounded-full hover:bg-blue-600 transition-colors shadow-md"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default Github;
