import { Message } from '../types/chat';

export class WebhookService {
  private webhookUrl: string;
  private headers: Record<string, string>;
  private userEmail: string;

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
        message,
        timestamp: new Date().toISOString(),
        sender: 'user',
        userEmail: this.userEmail
      };

      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: this.headers,
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        // Aguarda e retorna a resposta do n8n
        const responseData = await response.json();
        return responseData;
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Erro ao enviar mensagem via webhook:', error);
      throw error;
    }
  }

  // Simula recebimento de mensagens do webhook
  // Em um cenário real, isso seria um webhook endpoint que recebe mensagens
  async simulateIncomingMessage(message: string): Promise<Message> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          id: Date.now().toString(),
          text: message,
          sender: 'bot',
          timestamp: new Date()
        });
      }, 1000 + Math.random() * 2000); // Simula delay de rede
    });
  }
} 