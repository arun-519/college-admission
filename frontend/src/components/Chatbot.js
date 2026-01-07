import React, { useState, useRef, useEffect } from 'react';
import './Chatbot.css';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: 'Hello! How can I help you today?', type: 'bot' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getBotResponse = (message) => {
    const lowerMessage = message.toLowerCase().trim();
    
    // Greetings
    if (lowerMessage.match(/^(hi|hello|hey|good morning|good afternoon|good evening)/)) {
      return 'Hello! 👋 Welcome to Launchpad! I\'m here to help you with admissions, scholarships, loans, and college information. What would you like to know?';
    }
    
    // Scholarships
    if (lowerMessage.includes('scholarship') || lowerMessage.includes('financial aid') || lowerMessage.includes('funding')) {
      return 'Great question! 💰 We offer various scholarships:\n\n• Merit-based: Up to ₹50,000/year (90%+ required)\n• Need-based: Up to ₹75,000/year (income < ₹5L)\n• Sports: Up to ₹30,000/year\n• Minority: Up to ₹60,000/year\n\nVisit our Scholarships page to check eligibility and apply!';
    }
    
    // Loans
    if (lowerMessage.includes('loan') || lowerMessage.includes('borrow') || lowerMessage.includes('finance')) {
      return 'We partner with 50+ banks for education loans! 🏦\n\n• Interest rates: 8.5% - 11.25%\n• Loan amount: Up to ₹30 Lakhs\n• Processing fees: Some banks offer zero fees\n• Quick approval process\n\nCheck our Loan Assistance section to compare offers!';
    }
    
    // Admissions
    if (lowerMessage.includes('admission') || lowerMessage.includes('apply') || lowerMessage.includes('enroll')) {
      return 'Ready to start your journey? 🎓\n\n1. Browse colleges in "Courses & Colleges"\n2. Complete application in "Get Your College"\n3. Upload required documents\n4. Receive offer letter\n\nNeed help with any step? Just ask!';
    }
    
    // Colleges/Courses
    if (lowerMessage.includes('college') || lowerMessage.includes('course') || lowerMessage.includes('university')) {
      return 'We have 500+ colleges across India! 🏛️\n\nYou can filter by:\n• State/Region\n• Course (Engineering, Medical, Arts, Commerce)\n• Rating & Reviews\n\nVisit "Courses & Colleges" to explore and find your perfect match!';
    }
    
    // Documents
    if (lowerMessage.includes('document') || lowerMessage.includes('paper') || lowerMessage.includes('certificate')) {
      return 'For admission, you\'ll typically need:\n\n📄 10th & 12th mark sheets\n🆔 ID proof (Aadhaar/PAN)\n📸 Passport size photos\n🏛️ Caste certificate (if applicable)\n💰 Income certificate (for scholarships)\n\nUpload them securely in "Get Your College" section!';
    }
    
    // Contact/Help
    if (lowerMessage.includes('contact') || lowerMessage.includes('help') || lowerMessage.includes('support')) {
      return 'I\'m here to help! 😊\n\nYou can:\n• Browse colleges and courses\n• Apply for scholarships\n• Get loan assistance\n• Complete admissions\n\nOr submit an enquiry form for personalized assistance. What do you need help with?';
    }
    
    // Default response
    return 'I understand you\'re asking about: "' + message + '"\n\nI can help you with:\n🎓 College admissions & courses\n💰 Scholarships & financial aid\n🏦 Education loans\n📝 Application process\n\nWhat would you like to know more about?';
  };

  const sendMessage = () => {
    if (!inputValue.trim()) return;

    const userMessage = { text: inputValue, type: 'user' };
    const messageToSend = inputValue;
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');

    setTimeout(() => {
      const botResponse = { text: getBotResponse(messageToSend), type: 'bot' };
      setMessages(prev => [...prev, botResponse]);
    }, 500);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  return (
    <div className="chatbot-container">
      <button 
        className="chatbot-button" 
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close chat" : "Open chat"}
        type="button"
      >
        {isOpen ? '✕' : '💬'}
      </button>
      {isOpen && (
        <div className="chatbot-window" style={{ display: 'flex' }}>
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <div className="chatbot-avatar">🤖</div>
              <div>
                <h3>Launchpad Assistant</h3>
                <span className="chatbot-status">Online</span>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              className="chatbot-close"
              aria-label="Close chat"
            >
              ×
            </button>
          </div>
          <div className="chatbot-messages">
            {messages.map((msg, index) => (
              <div key={index} className={`message ${msg.type}`}>
                {msg.type === 'bot' && <div className="message-avatar">🤖</div>}
                <div className="message-content">
                  {msg.text.split('\n').map((line, i) => (
                    <React.Fragment key={i}>
                      {line}
                      {i < msg.text.split('\n').length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </div>
                {msg.type === 'user' && <div className="message-avatar">👤</div>}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <div className="chatbot-input">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask about admissions, scholarships, loans..."
            />
            <button 
              onClick={sendMessage} 
              className="chatbot-send-btn"
              disabled={!inputValue.trim()}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;

