import React, { useState, useEffect } from 'react';
import { Message } from '../types/chat';

interface MessageBubbleProps {
  message: Message;
}

// Função muito simples para converter markdown básico
const convertMarkdown = (text: string): string => {
  return text
    // Quebras de linha
    .replace(/\n/g, '<br>')
    // Negrito
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    // Itálico
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    // Listas numeradas simples
    .replace(/^(\d+)\.\s+(.*?)$/gm, '<li>$2</li>')
    // Listas com marcadores
    .replace(/^[-*]\s+(.*?)$/gm, '<li>$1</li>');
};

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.sender === 'user';
  const [renderedHtml, setRenderedHtml] = useState<string>('');

  // Para mensagens do usuário, mostrar texto simples
  if (isUser) {
    return (
      <div className={`message-bubble ${isUser ? 'user' : 'bot'}`}>
        <div className="message-content">
          <p className="message-text">{message.text}</p>
          <span className="message-time">
            {message.timestamp.toLocaleTimeString('pt-BR', {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
        </div>
      </div>
    );
  }

  // Para mensagens do bot, processar markdown com useEffect
  useEffect(() => {
    const processedText = message.text
      .replace(/\\n/g, '\n')
      .replace(/\\r\\n/g, '\n')
      .replace(/\\r/g, '\n')
      .trim();

    const htmlContent = convertMarkdown(processedText);

    console.log('=== DEBUG MARKDOWN ===');
    console.log('Texto original:', message.text);
    console.log('Texto processado:', processedText);
    console.log('HTML gerado:', htmlContent);
    console.log('=====================');

    setRenderedHtml(htmlContent);
  }, [message.text]);

  return (
    <div className={`message-bubble ${isUser ? 'user' : 'bot'}`}>
      <div className="message-content">
        <div
          className="message-text"
          dangerouslySetInnerHTML={{ 
            __html: renderedHtml || message.text
          }}
        />
        <span className="message-time">
          {message.timestamp.toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit'
          })}
        </span>
      </div>
    </div>
  );
};

export default MessageBubble; 