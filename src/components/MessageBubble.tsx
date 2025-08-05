import React from 'react';
import { Message } from '../types/chat';

interface MessageBubbleProps {
  message: Message;
}

// Função melhorada para converter markdown básico
const convertMarkdown = (text: string): string => {
  let html = text
    // Quebras de linha
    .replace(/\n/g, '<br>')
    // Headers (###, ##, #)
    .replace(/^###\s+(.*?)$/gm, '<h3>$1</h3>')
    .replace(/^##\s+(.*?)$/gm, '<h2>$1</h2>')
    .replace(/^#\s+(.*?)$/gm, '<h1>$1</h1>')
    // Negrito
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    // Itálico
    .replace(/\*(.*?)\*/g, '<em>$1</em>');

  // Processar listas de forma mais robusta
  const lines = html.split('<br>');
  let processedLines: string[] = [];
  let inOrderedList = false;
  let inUnorderedList = false;
  let orderedItems: string[] = [];
  let unorderedItems: string[] = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Verificar se é item de lista numerada
    const numberedMatch = line.match(/^(\d+)\.\s+(.*)$/);
    if (numberedMatch) {
      // Se estava em lista não ordenada, fechar
      if (inUnorderedList && unorderedItems.length > 0) {
        const listHtml = `<ul>${unorderedItems.join('')}</ul>`;
        processedLines.push(listHtml);
        inUnorderedList = false;
        unorderedItems = [];
      }
      
      if (!inOrderedList) {
        inOrderedList = true;
        orderedItems = [];
      }
      orderedItems.push(`<li>${numberedMatch[2]}</li>`);
      continue;
    }
    
    // Verificar se é item de lista com marcador
    const bulletMatch = line.match(/^[-*]\s+(.*)$/);
    if (bulletMatch) {
      // Se estava em lista ordenada, fechar
      if (inOrderedList && orderedItems.length > 0) {
        const listHtml = `<ol>${orderedItems.join('')}</ol>`;
        processedLines.push(listHtml);
        inOrderedList = false;
        orderedItems = [];
      }
      
      if (!inUnorderedList) {
        inUnorderedList = true;
        unorderedItems = [];
      }
      unorderedItems.push(`<li>${bulletMatch[1]}</li>`);
      continue;
    }
    
    // Se não é item de lista e estava em uma lista, fechar a lista
    if (inOrderedList && orderedItems.length > 0) {
      const listHtml = `<ol>${orderedItems.join('')}</ol>`;
      processedLines.push(listHtml);
      inOrderedList = false;
      orderedItems = [];
    }
    
    if (inUnorderedList && unorderedItems.length > 0) {
      const listHtml = `<ul>${unorderedItems.join('')}</ul>`;
      processedLines.push(listHtml);
      inUnorderedList = false;
      unorderedItems = [];
    }
    
    processedLines.push(line);
  }
  
  // Se ainda está em uma lista no final, fechar
  if (inOrderedList && orderedItems.length > 0) {
    const listHtml = `<ol>${orderedItems.join('')}</ol>`;
    processedLines.push(listHtml);
  }
  
  if (inUnorderedList && unorderedItems.length > 0) {
    const listHtml = `<ul>${unorderedItems.join('')}</ul>`;
    processedLines.push(listHtml);
  }
  
  return processedLines.join('<br>');
};

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.sender === 'user';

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

  // Para mensagens do bot, processar markdown de forma síncrona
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

  return (
    <div className={`message-bubble ${isUser ? 'user' : 'bot'}`}>
      <div className="message-content">
        <div
          className="message-text"
          dangerouslySetInnerHTML={{ 
            __html: htmlContent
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