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
      const payload = {
        message: message,
        userEmail: this.userEmail,
        timestamp: new Date().toISOString(),
        type: 'chat_message'
      };

      console.log('Enviando mensagem para webhook:', this.webhookUrl);
      console.log('Payload:', payload);

      // Criar um controller para timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 segundos de timeout

      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Resposta do webhook:', data);
      return data;
    } catch (error) {
      console.error('Erro ao enviar mensagem via webhook:', error);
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