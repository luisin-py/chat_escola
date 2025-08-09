import React, { useState, useEffect, useRef } from 'react';
import MessageBubble from './components/MessageBubble';
import ChatInput from './components/ChatInput';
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
  const [isWaitingForMultipleMessages, setIsWaitingForMultipleMessages] = useState(false);
  const [messageProgress, setMessageProgress] = useState<{ current: number; total: number } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Extract email from URL parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const email = urlParams.get('email');
    
    if (email) {
      console.log('📧 Email encontrado na URL:', email);
      const newUser: User = {
        email,
        isAuthenticated: true
      };
      setUser(newUser);
    } else {
      console.log('❌ Nenhum email encontrado na URL');
    }
  }, []);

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
        console.log('Timeout: Forçando reset do loading após 65 segundos');
        setIsLoading(false);
        setIsWaitingForMultipleMessages(false);
        setMessageProgress(null);
      }
    }, 65000); // 65 segundos

    return () => clearTimeout(timeoutId);
  }, [isLoading]);

  // Carregar mensagens antigas do Supabase
  useEffect(() => {
    const fetchMessages = async () => {
      if (user?.email) {
        console.log('📚 Carregando mensagens antigas do Supabase...');
        const { data, error } = await supabase
          .from('chat_messages')
          .select('*')
          .eq('email', user.email)
          .order('created_at', { ascending: true });
        
        if (!error && data) {
          console.log('📋 Mensagens encontradas:', data.length);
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
          console.log('✅ Mensagens antigas carregadas:', formatted.length);
        } else if (error) {
          console.error('❌ Erro ao carregar mensagens:', error);
        }
      }
    };
    fetchMessages();
  }, [user]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Função para processar múltiplas mensagens do webhook
  const processWebhookResponse = async (response: any, sessionId: string) => {
    console.log('🔄 Processando resposta do webhook:', response);
    
    if (!webhookService) {
      console.error('❌ WebhookService não disponível');
      return;
    }
    
    // Usar o método do webhookService para processar a resposta
    const messages = await webhookService.processResponse(response);
    
    console.log('📝 Mensagens processadas:', messages);
    console.log('📊 Total de mensagens:', messages.length);
    
    if (messages.length === 0) {
      console.log('⚠️ Nenhuma mensagem encontrada na resposta');
      return;
    }
    
    // Configurar progresso
    setMessageProgress({ current: 0, total: messages.length });
    
    // Adicionar cada mensagem com delay para simular digitação
    for (let i = 0; i < messages.length; i++) {
      const messageText = messages[i];
      console.log(`📨 Processando mensagem ${i + 1}/${messages.length}:`, messageText);
      
      const botMessage: Message = {
        id: `${sessionId}-${Date.now()}-${i}`,
        text: messageText,
        sender: 'bot',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, botMessage]);
      console.log(`✅ Mensagem ${i + 1} adicionada ao estado`);
      
      // Atualizar progresso
      setMessageProgress({ current: i + 1, total: messages.length });
      
      // Salvar no Supabase
      if (user?.email) {
        try {
          await supabase
            .from('chat_messages')
            .insert({
              email: user.email,
              user_message: '',
              bot_message: messageText,
              created_at: new Date().toISOString()
            });
          console.log(`💾 Mensagem ${i + 1} salva no Supabase`);
        } catch (error) {
          console.error(`❌ Erro ao salvar mensagem ${i + 1}:`, error);
        }
      }
      
      // Pequeno delay entre mensagens para simular digitação
      if (i < messages.length - 1) {
        console.log(`⏳ Aguardando 800ms antes da próxima mensagem...`);
        await new Promise(resolve => setTimeout(resolve, 800));
      }
    }
    
    console.log('🎉 Todas as mensagens foram processadas com sucesso!');
    // Limpar progresso
    setMessageProgress(null);
  };

  const handleSendMessage = async (text: string) => {
    if (!webhookService) {
      alert('Configure uma URL de webhook primeiro!');
      return;
    }

    console.log('🚀 INICIANDO ENVIO DE MENSAGEM');
    
    const sessionId = Date.now().toString();
    
    const userMessage: Message = {
      id: `${sessionId}-user`,
      text,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setIsWaitingForMultipleMessages(true);
    console.log('✅ Loading definido como true');

    try {
      console.log('📡 Fazendo chamada para o webhook...');
      const response = await webhookService.sendMessage(text);
      console.log('📨 Resposta do webhook recebida:', response);
      
      // Processar a resposta do webhook
      await processWebhookResponse(response, sessionId);
      
      // Salvar mensagem do usuário no Supabase
      try {
        await supabase
          .from('chat_messages')
          .insert({
            email: user?.email,
            user_message: text,
            bot_message: '',
            created_at: new Date().toISOString()
          });
        console.log('💾 Mensagem do usuário salva no Supabase');
      } catch (saveError) {
        console.error('❌ Erro ao salvar no Supabase:', saveError);
      }
      
    } catch (error) {
      console.error('❌ Erro na chamada do webhook:', error);
      
      let errorMessage = 'Erro de conexão. Tente novamente.';
      if (error instanceof Error && error.message.includes('Timeout')) {
        errorMessage = 'O servidor está demorando para responder. Tente novamente em alguns segundos.';
      }
      
      const errorMsg: Message = {
        id: `${sessionId}-error`,
        text: errorMessage,
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      // Parar o loading após processar todas as mensagens
      setIsWaitingForMultipleMessages(false);
      setIsLoading(false);
      setMessageProgress(null);
      console.log('✅ Loading finalizado');
    }
  };

  // Função para receber mensagens adicionais do webhook (mantida para compatibilidade)
  const receiveAdditionalMessage = (messageText: string) => {
    console.log('📨 Mensagem adicional recebida:', messageText);
    
    const additionalMessage: Message = {
      id: (Date.now() + Math.random()).toString(),
      text: messageText,
      sender: 'bot' as const,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, additionalMessage]);
    console.log('✅ Mensagem adicional adicionada ao estado');
    
    // Salvar mensagem adicional no Supabase
    if (user?.email) {
      (async () => {
        try {
          await supabase
            .from('chat_messages')
            .insert({
              email: user.email,
              user_message: '',
              bot_message: messageText,
              created_at: new Date().toISOString()
            });
          console.log('💾 Mensagem adicional salva no Supabase');
        } catch (error: any) {
          console.error('❌ Erro ao salvar mensagem adicional:', error);
        }
      })();
    }
  };

  // Expor a função globalmente para o webhook
  useEffect(() => {
    (window as any).receiveAdditionalMessage = receiveAdditionalMessage;
    
    // Timeout para parar o loading após 2 minutos
    if (isWaitingForMultipleMessages) {
      const timeoutId = setTimeout(() => {
        setIsWaitingForMultipleMessages(false);
        setIsLoading(false);
        setMessageProgress(null);
        console.log('⏰ Timeout para aguardar múltiplas mensagens');
      }, 120000); // 120 segundos (2 minutos)
      
      return () => clearTimeout(timeoutId);
    }
  }, [isWaitingForMultipleMessages, user?.email]);

  // Show loading or error if no email in URL
  if (!user) {
    return (
      <div className="app">
        <div className="login-container">
          <div className="login-content">
            <div className="login-form-section">
              <div className="login-card">
                <div className="login-header">
                  <h1>
                    <span className="title-pink">IA.</span>
                    <span className="title-white">NOVA ARQUITETURA</span>
                  </h1>
                  <p>Email não encontrado na URL</p>
                  <p>Use: ?email=seu@email.com</p>
                </div>
              </div>
            </div>

            <div className="character-section">
              <div className="character-image">
                <img src="/RE.ARQ-BALAO.png" alt="RE.ARQ" />
              </div>
            </div>
          </div>
        </div>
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
          <div className="user-email">
            {user.email}
          </div>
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
              <span className="typing-text">
                {messageProgress 
                  ? `Digitando... (${messageProgress.current}/${messageProgress.total})`
                  : 'Digitando...'
                }
              </span>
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