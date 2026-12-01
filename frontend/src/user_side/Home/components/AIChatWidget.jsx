// Floating AI travel assistant widget shown throughout the site.
// It renders a toggle bubble and a chat panel, keeps the conversation
// history in state, and calls the AI API to answer traveler questions.

import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, X, Send, Bot, User, Loader } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../../../shared/context/AuthContext.jsx';
import { aiApi } from '../../../shared/api/api.js';
import RecommendationCard from '../../../shared/ui/RecommendationCard.jsx';

// Renders the chat bubble and panel and handles sending messages to the AI API.
const AIChatWidget = () => {
  // Controls whether the panel is open plus the input value and loading flag.
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();
  const messagesEndRef = useRef(null);

  // Conversation history. Each entry uses a role and a parts array for the AI API.
  const [messages, setMessages] = useState([
    {
      role: 'model',
      parts: [{ text: "Hello! I'm your AI assistant for exploring Ethiopia. How can I help you plan your adventure today?" }],
    },
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Keeps the message list scrolled to the newest entry whenever the panel is open.
  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Validates the input, appends the user message, and requests an AI reply.
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    if (!user) {
      toast.error('Please log in to use the AI chat.');
      return;
    }

    const userMessage = { role: 'user', parts: [{ text: input }] };

    // Builds a clean history for the API call, leaving out local only fields.
    const apiHistory = messages.map(({ role, parts }) => ({ role, parts }));

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await aiApi.sendChatMessage(input, apiHistory);
      const modelMessage = {
        role: 'model',
        parts: [{ text: response.reply }],
        recommendations: response.recommendations || [],
      };
      setMessages((prev) => [...prev, modelMessage]);
    } catch (error) {
      console.error('AI Chat Error:', error);
      const errorMessage = {
        role: 'model',
        parts: [{ text: "Sorry, I'm having trouble connecting. Please try again later." }],
        isError: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
      toast.error(error.response?.data?.error || 'Failed to get a response.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsOpen(!isOpen)}
          className="bg-primary-600 text-white rounded-full p-4 shadow-lg hover:bg-primary-700 transition-colors"
          aria-label="Open AI Chat"
        >
          <AnimatePresence initial={false}>
            {isOpen ? (
              <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
                <X size={24} />
              </motion.div>
            ) : (
              <motion.div key="open" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
                <MessageSquare size={24} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="fixed bottom-24 right-6 w-full max-w-md h-[70vh] bg-white rounded-2xl shadow-2xl flex flex-col z-40 border border-neutral-200"
          >
            <div className="flex items-center justify-between p-4 border-b bg-neutral-50 rounded-t-2xl">
              <div className="flex items-center gap-3">
                <Bot className="text-primary-600" size={24} />
                <h3 className="font-bold text-lg text-neutral-800">AI Travel Assistant</h3>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-neutral-400 hover:text-neutral-600">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto bg-neutral-100">
              <div className="space-y-4">
                {messages.map((msg, index) => (
                  <div key={index} className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.role === 'model' && (
                      <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <Bot size={18} className="text-white" />
                      </div>
                    )}
                    <div className="max-w-xs md:max-w-sm space-y-2">
                      <div
                        className={`px-4 py-3 rounded-2xl ${
                          msg.role === 'user'
                            ? 'bg-primary-600 text-white rounded-br-none'
                            : msg.isError
                            ? 'bg-danger-100 text-danger-800 rounded-bl-none'
                            : 'bg-white text-neutral-800 rounded-bl-none border border-neutral-200'
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap">{msg.parts[0].text}</p>
                      </div>
                      {msg.role === 'model' && msg.recommendations?.length > 0 && (
                        <div className="space-y-2">
                          {msg.recommendations.map((rec) => (
                            <RecommendationCard key={`${rec.type}-${rec.id}`} recommendation={rec} />
                          ))}
                        </div>
                      )}
                    </div>
                    {msg.role === 'user' && (
                      <div className="w-8 h-8 bg-neutral-300 rounded-full flex items-center justify-center flex-shrink-0">
                        <User size={18} className="text-neutral-600" />
                      </div>
                    )}
                  </div>
                ))}
                {isLoading && (
                  <div className="flex items-end gap-2 justify-start">
                    <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <Bot size={18} className="text-white" />
                    </div>
                    <div className="px-4 py-3 rounded-2xl bg-white border border-neutral-200">
                      <div className="flex items-center gap-2">
                        <Loader size={16} className="animate-spin text-primary-600" />
                        <span className="text-sm text-neutral-500">Thinking...</span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            <div className="p-4 border-t bg-white rounded-b-2xl">
              <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(e);
                    }
                  }}
                  placeholder={user ? 'Ask about destinations, tours...' : 'Please log in to chat'}
                  disabled={!user || isLoading}
                  className="flex-1 w-full px-4 py-2 bg-neutral-100 border border-neutral-200 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                />
                <button
                  type="submit"
                  disabled={!user || isLoading || !input.trim()}
                  className="p-3 bg-primary-600 text-white rounded-full hover:bg-primary-700 disabled:bg-neutral-400 transition-colors"
                  aria-label="Send Message"
                >
                  <Send size={18} />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIChatWidget;
