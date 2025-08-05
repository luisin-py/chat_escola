import React, { useMemo } from 'react';
import { Message } from '../types/chat';

interface MessageBubbleProps {
  message: Message;
}

// Função simples para converter markdown básico para HTML
const simpleMarkdownToHtml = (text: string): string => {
  let html = text
    // Quebras de linha
    .replace(/\n/g, '<br>')
    // Negrito
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.*?)__/g, '<strong>$1</strong>')
    // Itálico
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/_(.*?)_/g, '<em>$1</em>')
    // Código inline
    .replace(/`(.*?)`/g, '<code>$1</code>')
    // Blocos de código
    .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');

  // Processar listas numeradas
  const lines = html.split('<br>');
  let inList = false;
  let listItems: string[] = [];
  
  const processedLines = lines.map(line => {
    // Verificar se é um item de lista numerada
    const numberedMatch = line.match(/^(\d+)\.\s+(.*)$/);
    if (numberedMatch) {
      if (!inList) {
        inList = true;
        listItems = [];
      }
      listItems.push(`<li>${numberedMatch[2]}</li>`);
      return null; // Será processado depois
    }
    
    // Verificar se é um item de lista com marcador
    const bulletMatch = line.match(/^[-*]\s+(.*)$/);
    if (bulletMatch) {
      if (!inList) {
        inList = true;
        listItems = [];
      }
      listItems.push(`<li>${bulletMatch[1]}</li>`);
      return null; // Será processado depois
    }
    
    // Se não é item de lista e estava em uma lista, fechar a lista
    if (inList && listItems.length > 0) {
      inList = false;
      const listHtml = `<ol>${listItems.join('')}</ol>`;
      listItems = [];
      return listHtml + line;
    }
    
    return line;
  });
  
  // Se ainda está em uma lista no final, fechar
  if (inList && listItems.length > 0) {
    processedLines.push(`<ol>${listItems.join('')}</ol>`);
  }
  
  return processedLines.filter(line => line !== null).join('<br>');
};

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
      
      // Usar nossa função simples de markdown
      const result = simpleMarkdownToHtml(processedText);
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