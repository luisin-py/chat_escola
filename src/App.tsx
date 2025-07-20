import React, { useState, useEffect, useRef } from 'react';
import MessageBubble from './components/MessageBubble';
import ChatInput from './components/ChatInput';
import LoginForm from './components/LoginForm';
import SiteClubIcon from './components/SiteClubIcon';
import { Message } from './types/chat';
import { User } from './types/auth';
import './App.css';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoginLoading, setIsLoginLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLogin = async (email: string) => {
    setIsLoginLoading(true);
    
    // Simula um delay de login
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newUser: User = {
      email,
      isAuthenticated: true
    };
    
    setUser(newUser);
    setIsLoginLoading(false);
  };

  const handleLogout = () => {
    setUser(null);
    setMessages([]);
  };

  const handleSendMessage = async (text: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      text,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Simula resposta do bot
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const botText = 'Esta é uma resposta simulada do chat. Em uma implementação real, aqui seria integrado com um serviço de IA.';
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: botText,
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Erro:', error);
      const errorMessage: Message = {
        id: Date.now().toString(),
        text: 'Erro de conexão. Tente novamente.',
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Se não estiver logado, mostra a tela de login
  if (!user) {
    return (
      <div className="app">
        <LoginForm onLogin={handleLogin} isLoading={isLoginLoading} />
      </div>
    );
  }

  return (
    <div className="app">
      <div className="chat-container">
        <div className="chat-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: 32, paddingLeft: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
            <SiteClubIcon size={140} />
            <h1 style={{ margin: 0 }}>Chat Escola</h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
            <button onClick={handleLogout} className="logout-button" style={{ fontSize: 13, padding: '6px 14px', marginLeft: 0 }}>Sair</button>
          </div>
        </div>

        <div className="messages-container">
          {messages.length === 0 ? (
            <div style={{ height: '100%' }}></div>
          ) : (
            messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
      </div>
    </div>
  );
};

export default App; 