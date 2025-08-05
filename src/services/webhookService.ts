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

      const data = await response.json();
      console.log('📄 WebhookService: Dados recebidos:', data);
      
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
    } catch (error) {
      console.error('💥 WebhookService: Erro:', error);
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Timeout: A requisição demorou muito para responder');
      }
      throw error;
    }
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