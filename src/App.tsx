import React, { useState, useEffect, useRef } from 'react';
import MessageBubble from './components/MessageBubble';
import ChatInput from './components/ChatInput';
import LoginForm from './components/LoginForm';
import SiteClubIcon from './components/SiteClubIcon';
import { WebhookService } from './services/webhookService';
import { supabase } from './services/supabaseClient';
import { Message } from './types/chat';
import { User } from './types/auth';
import './App.css';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [webhookUrl] = useState('https://webhook.luisautomacoes.store/webhook/chatescola');
  const [webhookService, setWebhookService] = useState<WebhookService | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoginLoading, setIsLoginLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Novo: determina se já foi enviada a primeira mensagem
  const hasSentFirstMessage = messages.length > 0;

  useEffect(() => {
    if (webhookUrl) {
      setWebhookService(new WebhookService(webhookUrl, user?.email || ''));
    }
  }, [webhookUrl, user?.email]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const fetchMessages = async () => {
      if (user?.email) {
        const { data, error } = await supabase
          .from('chat_messages')
          .select('*')
          .eq('email', user.email)
          .order('created_at', { ascending: true });
        if (!error && data) {
          // Intercala mensagens user/bot conforme a ordem de criação
          const formatted: Message[] = [];
          data.forEach((msg: any) => {
            if (msg.user_message) {
              formatted.push({
                id: msg.id.toString() + '-user',
                text: msg.user_message,
                sender: 'user',
                timestamp: new Date(msg.created_at)
              });
            }
            if (msg.bot_message) {
              formatted.push({
                id: msg.id.toString() + '-bot',
                text: msg.bot_message,
                sender: 'bot',
                timestamp: new Date(msg.created_at)
              });
            }
          });
          setMessages(formatted);
        }
      }
    };
    fetchMessages();
  }, [user]);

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
    setWebhookService(null);
  };

  const handleSendMessage = async (text: string) => {
    if (!webhookService) {
      alert('Configure uma URL de webhook primeiro!');
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      text,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Envia mensagem via webhook e aguarda resposta do n8n
      const response = await webhookService.sendMessage(text);
      // O n8n pode retornar { mensagem: '...', ... } ou { message: '...', ... }
      const botText = response.mensagem || response.message || 'Resposta recebida.';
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
            <SiteClubIcon size={140} iconType={hasSentFirstMessage ? 'alt' : 'default'} />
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
          {isLoading && (
            <div className="typing-indicator">
              <span className="dot"></span>
              <span className="dot"></span>
              <span className="dot"></span>
              <span style={{ marginLeft: 8, color: '#f733a1', fontWeight: 500 }}>Digitando...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
      </div>
    </div>
  );
};

export default App; 