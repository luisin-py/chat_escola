import React, { useMemo } from 'react';
import { Message } from '../types/chat';
import { marked } from 'marked';

interface MessageBubbleProps {
  message: Message;
}

// Configurar marked globalmente uma única vez
if (typeof window !== 'undefined') {
  marked.setOptions({
    breaks: true,
    gfm: true
  });
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.sender === 'user';

  // Processar markdown de forma síncrona e memoizada
  const renderedContent = useMemo(() => {
    if (isUser) {
      return message.text;
    }

    try {
      // Processar o texto primeiro
      const processedText = message.text
        .replace(/\\n/g, '\n')
        .replace(/\\r\\n/g, '\n')
        .replace(/\\r/g, '\n')
        .trim();
      
      console.log('Texto original:', message.text);
      console.log('Texto processado:', processedText);
      
      // Processar o markdown de forma síncrona
      const result = marked.parse(processedText) as string;
      console.log('Markdown renderizado:', result);
      
      return result;
    } catch (error) {
      console.error('Erro ao processar markdown:', error);
      return message.text;
    }
  }, [message.text, isUser]);

  return (
    <div className={`message-bubble ${isUser ? 'user' : 'bot'}`}>
      <div className="message-content">
        {isUser ? (
          <p className="message-text">{renderedContent}</p>
        ) : (
          <div
            className="message-text"
            dangerouslySetInnerHTML={{ 
              __html: renderedContent
            }}
          />
        )}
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