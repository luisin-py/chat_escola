import React, { useState, useEffect, useRef } from 'react';
import MessageBubble from './components/MessageBubble';
import ChatInput from './components/ChatInput';
import LoginForm from './components/LoginForm';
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

  useEffect(() => {
    if (webhookUrl) {
      setWebhookService(new WebhookService(webhookUrl, user?.email || ''));
    }
  }, [webhookUrl, user?.email]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Garantir que o loading seja resetado se algo der errado
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (isLoading) {
        console.log('Timeout: Forçando reset do loading após 35 segundos');
        setIsLoading(false);
      }
    }, 35000); // 35 segundos

    return () => clearTimeout(timeoutId);
  }, [isLoading]);

  useEffect(() => {
    const fetchMessages = async () => {
      if (user?.email) {
        const { data, error } = await supabase
          .from('chat_messages')
          .select('*')
          .eq('email', user.email)
          .order('created_at', { ascending: true });
        if (!error && data) {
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

    console.log('=== INICIANDO ENVIO DE MENSAGEM ===');
    
    const userMessage: Message = {
      id: Date.now().toString(),
      text,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    console.log('Estado de loading definido como true');

    try {
      console.log('Fazendo chamada para o webhook...');
      const response = await webhookService.sendMessage(text);
      console.log('Resposta do webhook recebida:', response);
      
      const botText = response.mensagem || response.message || 'Resposta recebida.';
      
      // Debug para verificar a mensagem completa
      console.log('Resposta completa do bot:', botText);
      console.log('Tamanho da mensagem:', botText.length);
      
      // Separar mensagens por quebras de linha duplas ou pontos finais seguidos de quebra de linha
      const messageParts = botText
        .split(/\n\s*\n/) // Separar por quebras de linha duplas
        .filter((part: string) => part.trim().length > 0) // Remover partes vazias
        .map((part: string) => part.trim());
      
      console.log('Partes da mensagem separadas:', messageParts);
      
      // Criar uma mensagem para cada parte
      const botMessages: Message[] = messageParts.map((part: string, index: number) => ({
        id: (Date.now() + index + 1).toString(),
        text: part,
        sender: 'bot' as const,
        timestamp: new Date()
      }));
      
      console.log('Mensagens do bot criadas:', botMessages);
      
      // Adicionar todas as mensagens de uma vez para evitar múltiplas re-renderizações
      setMessages(prev => [...prev, ...botMessages]);
      console.log('Mensagens adicionadas ao estado');
      
    } catch (error) {
      console.error('Erro na chamada do webhook:', error);
      const errorMessage: Message = {
        id: Date.now().toString(),
        text: 'Erro de conexão. Tente novamente.',
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      console.log('Definindo loading como false');
      setIsLoading(false);
      console.log('=== FIM DO ENVIO DE MENSAGEM ===');
    }
  };

  // Tela de login
  if (!user) {
    return (
      <div className="app">
        <LoginForm onLogin={handleLogin} isLoading={isLoginLoading} />
      </div>
    );
  }

  // Tela do chat
  return (
    <div className="app">
      <div className="chat-container">
        <div className="chat-header">
          <div className="header-left">
            <div className="profile-picture">
              <img src="/ICONE-REARQ.png" alt="RE.ARQ" className="profile-image" />
            </div>
            <img src="/REARQ-ESCRITO.png" alt="RE.ARQ" className="header-logo" />
          </div>
          <button onClick={handleLogout} className="logout-button">
            SAIR
          </button>
        </div>

        <div className="messages-container">
          {messages.length === 0 ? (
            <div className="welcome-message">
              <div className="message-bubble bot">
                <div className="message-content">
                  <p className="message-text">OI, POSSO TE AJUDAR?</p>
                </div>
              </div>
            </div>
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
              <span className="typing-text">Digitando...</span>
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