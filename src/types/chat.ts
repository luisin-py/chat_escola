export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

export interface WebhookConfig {
  url: string;
  headers?: Record<string, string>;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  webhookUrl: string;
} 