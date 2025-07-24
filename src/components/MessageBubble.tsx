import React from 'react';
import { Message } from '../types/chat';
import { marked } from 'marked';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.sender === 'user';

  // Configurar marked para processar corretamente
  marked.setOptions({
    breaks: true,
    gfm: true
  });

  return (
    <div className={`message-bubble ${isUser ? 'user' : 'bot'}`}>
      <div className="message-content">
        {isUser ? (
          <p className="message-text">{message.text}</p>
        ) : (
          <div
            className="message-text"
            dangerouslySetInnerHTML={{ 
              __html: marked.parse(message.text.replace(/\\n/g, '\n')) 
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