export class WebhookService {
  private webhookUrl: string;
  private userEmail: string;
  private headers: Record<string, string>;

  constructor(webhookUrl: string, userEmail: string, headers: Record<string, string> = {}) {
    this.webhookUrl = webhookUrl;
    this.userEmail = userEmail;
    this.headers = {
      'Content-Type': 'application/json',
      ...headers
    };
  }

  async sendMessage(message: string): Promise<any> {
    try {
      console.log('🔗 WebhookService: Iniciando envio');
      
      const payload = {
        message: message,
        userEmail: this.userEmail,
        timestamp: new Date().toISOString(),
        type: 'chat_message'
      };

      console.log('📤 WebhookService: Enviando para:', this.webhookUrl);
      console.log('📦 WebhookService: Payload:', payload);

      // Criar um controller para timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        console.log('⏰ WebhookService: Timeout atingido (60s)');
        controller.abort();
      }, 60000); // 60 segundos de timeout

      console.log('🌐 WebhookService: Fazendo fetch...');
      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      console.log('📥 WebhookService: Resposta recebida, status:', response.status);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Verificar se a resposta é um stream ou JSON
      const contentType = response.headers.get('content-type');
      console.log('📋 WebhookService: Content-Type:', contentType);

      if (contentType && contentType.includes('text/plain')) {
        // Resposta como texto simples
        const textData = await response.text();
        console.log('📄 WebhookService: Dados recebidos (texto):', textData);
        
        // Tentar fazer parse como JSON, se falhar, retornar como string
        try {
          const parsedData = JSON.parse(textData);
          return parsedData;
        } catch (parseError) {
          return {
            mensagem: textData,
            message: textData,
            success: true
          };
        }
      } else {
        // Resposta como JSON
        const data = await response.json();
        console.log('📄 WebhookService: Dados recebidos (JSON):', data);
        
        // Garantir que a resposta seja um JSON válido
        if (typeof data === 'string') {
          // Se a resposta for uma string, tentar fazer parse
          try {
            const parsedData = JSON.parse(data);
            return parsedData;
          } catch (parseError) {
            // Se não conseguir fazer parse, retornar como objeto com a mensagem
            return {
              mensagem: data,
              message: data,
              success: true
            };
          }
        }
        
        return data;
      }
    } catch (error) {
      console.error('💥 WebhookService: Erro:', error);
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Timeout: A requisição demorou muito para responder');
      }
      throw error;
    }
  }

  // Método para processar respostas que podem conter múltiplas mensagens
  async processResponse(response: any): Promise<string[]> {
    console.log('🔄 WebhookService: Processando resposta:', response);
    
    const messages: string[] = [];
    
    if (typeof response === 'string') {
      // Se for uma string, verificar se tem múltiplas linhas
      const lines = response.split('\n').filter(line => line.trim() !== '');
      if (lines.length > 1) {
        // Agrupar linhas em blocos lógicos baseados em padrões markdown
        const groupedMessages = this.groupLinesIntoMessages(lines);
        messages.push(...groupedMessages);
      } else {
        // Uma linha = uma mensagem
        messages.push(response);
      }
    } else if (response && typeof response === 'object') {
      // Verificar diferentes formatos de resposta
      if (Array.isArray(response)) {
        // Se for um array direto
        response.forEach((item: any) => {
          if (typeof item === 'string') {
            messages.push(item);
          } else if (item && typeof item === 'object') {
            const text = item.mensagem || item.message || item.text || item.response;
            if (text) messages.push(text);
          }
        });
      } else if (response.messages && Array.isArray(response.messages)) {
        // Se tiver propriedade 'messages'
        response.messages.forEach((msg: any) => {
          if (typeof msg === 'string') {
            messages.push(msg);
          } else if (msg && typeof msg === 'object') {
            const text = msg.mensagem || msg.message || msg.text || msg.response;
            if (text) messages.push(text);
          }
        });
      } else if (response.responses && Array.isArray(response.responses)) {
        // Se tiver propriedade 'responses'
        response.responses.forEach((msg: any) => {
          if (typeof msg === 'string') {
            messages.push(msg);
          } else if (msg && typeof msg === 'object') {
            const text = msg.mensagem || msg.message || msg.text || msg.response;
            if (text) messages.push(text);
          }
        });
      } else {
        // Mensagem única - verificar se tem múltiplas linhas
        const text = response.mensagem || response.message || response.text || response.response;
        if (text) {
          if (typeof text === 'string') {
            const lines = text.split('\n').filter(line => line.trim() !== '');
            if (lines.length > 1) {
              const groupedMessages = this.groupLinesIntoMessages(lines);
              messages.push(...groupedMessages);
            } else {
              messages.push(text);
            }
          } else {
            messages.push(text);
          }
        }
      }
    }
    
    // Filtrar mensagens vazias e duplicadas
    const uniqueMessages = messages
      .filter(msg => msg && msg.trim() !== '')
      .filter((msg, index, arr) => arr.indexOf(msg) === index);
    
    console.log('📝 WebhookService: Mensagens extraídas:', uniqueMessages);
    return uniqueMessages;
  }

  // Método auxiliar para agrupar linhas em mensagens lógicas
  private groupLinesIntoMessages(lines: string[]): string[] {
    const messages: string[] = [];
    let currentMessage = '';
    let inList = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmedLine = line.trim();
      
      // Verificar se é um item de lista (começa com número + ponto ou -)
      const isListItem = /^(\d+\.|\-|\*)\s/.test(trimmedLine);
      
      // Verificar se é um cabeçalho (começa com #)
      const isHeader = /^#{1,6}\s/.test(trimmedLine);
      
      // Verificar se é uma linha vazia (separador)
      const isEmpty = trimmedLine === '';
      
      if (isHeader) {
        // Se já temos uma mensagem acumulada, salvá-la
        if (currentMessage.trim()) {
          messages.push(currentMessage.trim());
          currentMessage = '';
        }
        // Adicionar o cabeçalho como nova mensagem
        messages.push(trimmedLine);
        inList = false;
      } else if (isListItem) {
        // Se já temos uma mensagem acumulada e não estamos em uma lista, salvá-la
        if (currentMessage.trim() && !inList) {
          messages.push(currentMessage.trim());
          currentMessage = '';
        }
        // Adicionar o item da lista
        currentMessage += (currentMessage ? '\n' : '') + trimmedLine;
        inList = true;
      } else if (isEmpty) {
        // Linha vazia - finalizar mensagem atual
        if (currentMessage.trim()) {
          messages.push(currentMessage.trim());
          currentMessage = '';
        }
        inList = false;
      } else {
        // Linha normal de texto
        if (inList) {
          // Se estamos em uma lista, continuar acumulando
          currentMessage += '\n' + trimmedLine;
        } else {
          // Se não estamos em uma lista, verificar se é um novo parágrafo
          if (currentMessage.trim() && !currentMessage.endsWith('\n')) {
            // Finalizar mensagem anterior e começar nova
            messages.push(currentMessage.trim());
            currentMessage = trimmedLine;
          } else {
            // Continuar acumulando na mesma mensagem
            currentMessage += (currentMessage ? '\n' : '') + trimmedLine;
          }
        }
      }
    }
    
    // Adicionar a última mensagem se houver
    if (currentMessage.trim()) {
      messages.push(currentMessage.trim());
    }
    
    return messages;
  }

  // Simula recebimento de mensagens do webhook
  // Em um cenário real, isso seria um webhook endpoint que recebe mensagens
  async receiveMessage(): Promise<any> {
    // Simulação de recebimento de mensagem
    return {
      message: 'Mensagem recebida via webhook',
      timestamp: new Date().toISOString()
    };
  }
} 