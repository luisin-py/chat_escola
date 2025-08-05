import React, { useMemo, useEffect } from 'react';
import { Message } from '../types/chat';
import { marked } from 'marked';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.sender === 'user';

  // Configurar marked apenas uma vez
  useEffect(() => {
    marked.setOptions({
      breaks: true,
      gfm: true
    });
  }, []);

  // Memoizar a renderização do markdown para evitar re-processamento desnecessário
  const renderedContent = useMemo(() => {
    if (isUser) {
      return message.text;
    } else {
      // Processar o markdown uma vez e memoizar o resultado
      const processedText = message.text
        .replace(/\\n/g, '\n')
        .replace(/\\r\\n/g, '\n')
        .replace(/\\r/g, '\n');
      
      try {
        return marked.parse(processedText) as string;
      } catch (error) {
        console.error('Erro ao processar markdown:', error);
        return processedText; // Fallback para texto simples
      }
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