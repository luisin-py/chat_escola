import React, { useMemo, useState, useEffect } from 'react';
import { Message } from '../types/chat';
import { marked } from 'marked';

interface MessageBubbleProps {
  message: Message;
}

// Configurar marked globalmente uma única vez
let markedConfigured = false;
const configureMarked = () => {
  if (!markedConfigured) {
    marked.setOptions({
      breaks: true,
      gfm: true
    });
    markedConfigured = true;
  }
};

// Hook personalizado para processar markdown
const useMarkdownProcessor = (text: string, isUser: boolean) => {
  const [processedHtml, setProcessedHtml] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    // Configurar marked se necessário
    configureMarked();

    if (isUser) {
      setProcessedHtml(text);
      return;
    }

    setIsProcessing(true);

    // Processar markdown de forma assíncrona para evitar bloqueios
    const processMarkdown = () => {
      try {
        // Processar o texto primeiro
        const processedText = text
          .replace(/\\n/g, '\n')
          .replace(/\\r\\n/g, '\n')
          .replace(/\\r/g, '\n')
          .trim();
        
        // Processar o markdown
        const html = marked.parse(processedText) as string;
        setProcessedHtml(html);
      } catch (error) {
        console.error('Erro ao processar markdown:', error);
        setProcessedHtml(text);
      } finally {
        setIsProcessing(false);
      }
    };

    // Usar requestAnimationFrame para garantir que o DOM esteja pronto
    requestAnimationFrame(processMarkdown);
  }, [text, isUser]);

  return { processedHtml, isProcessing };
};

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.sender === 'user';
  const { processedHtml, isProcessing } = useMarkdownProcessor(message.text, isUser);

  // Se ainda está processando e é uma mensagem do bot, mostrar texto simples temporariamente
  const displayContent = isProcessing && !isUser ? message.text : processedHtml;

  return (
    <div className={`message-bubble ${isUser ? 'user' : 'bot'}`}>
      <div className="message-content">
        {isUser ? (
          <p className="message-text">{displayContent}</p>
        ) : (
          <div
            className="message-text"
            dangerouslySetInnerHTML={{ 
              __html: displayContent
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