# 💬 Chat Escola

Um chat moderno em TypeScript que envia mensagens via webhook e exibe as respostas como uma conversa em tempo real.

> **Atualização**: Projeto migrado para branch main - deploy otimizado para Netlify

## 🚀 Funcionalidades

- **Sistema de login**: Autenticação simples com email
- **Interface moderna**: Design responsivo e intuitivo
- **Envio via webhook**: Mensagens são enviadas para uma URL configurável
- **Identificação do usuário**: Email é incluído em todas as mensagens enviadas
- **Simulação de respostas**: Recebe e exibe mensagens como uma conversa real
- **Webhook fixo**: Configurado para webhook.luisautomacoes.store
- **Tempo real**: Atualizações automáticas e scroll suave

## 🛠️ Tecnologias

- **React 18** com TypeScript
- **Vite** para build e desenvolvimento
- **CSS moderno** com gradientes e animações
- **Webhook integration** para comunicação externa

## 📦 Instalação

1. Clone o repositório:
```bash
git clone <seu-repositorio>
cd chat-escola
```

2. Instale as dependências:
```bash
npm install
```

3. Execute o projeto:
```bash
npm run dev
```

4. Abra http://localhost:3000 no seu navegador

## 🔧 Configuração do Webhook

### Para testes, você pode usar:

1. **Webhook.site**: 
   - Acesse https://webhook.site
   - Copie a URL única gerada
   - Cole no campo de configuração do chat

2. **Discord Webhook**:
   - Crie um webhook no Discord
   - Use a URL do webhook no chat

3. **Slack Webhook**:
   - Configure um webhook no Slack
   - Use a URL fornecida

### Como configurar:

1. Clique em "Editar" na seção de configuração do webhook
2. Cole a URL do seu webhook
3. Clique em "Salvar"
4. Comece a enviar mensagens!

## 📱 Como usar

1. **Faça login**: Insira seu email para começar
2. **Envie mensagens**: Digite sua mensagem e pressione Enter ou clique no botão de enviar
3. **Veja as respostas**: As mensagens aparecem como uma conversa em tempo real
4. **Monitore o webhook**: As mensagens são enviadas para webhook.luisautomacoes.store com o email do usuário

## 🎨 Características da Interface

- **Design responsivo**: Funciona em desktop e mobile
- **Animações suaves**: Transições e hover effects
- **Tema moderno**: Gradientes e sombras elegantes
- **UX intuitiva**: Feedback visual para ações do usuário

## 🔄 Fluxo de Funcionamento

1. **Usuário faz login** → Email é capturado e armazenado
2. **Usuário digita mensagem** → Interface atualiza imediatamente
3. **Mensagem enviada via webhook** → POST para webhook.luisautomacoes.store (incluindo email do usuário)
4. **Simulação de resposta** → Bot responde após delay realista
5. **Conversa continua** → Interface atualiza com nova mensagem

## 🚀 Scripts Disponíveis

- `npm run dev` - Inicia servidor de desenvolvimento
- `npm run build` - Gera build de produção
- `npm run preview` - Visualiza build de produção

## 📝 Estrutura do Projeto

```
src/
├── components/          # Componentes React
│   ├── MessageBubble.tsx
│   ├── ChatInput.tsx
│   ├── WebhookConfig.tsx
│   ├── LoginForm.tsx
│   └── UserInfo.tsx
├── services/           # Serviços e lógica de negócio
│   └── webhookService.ts
├── types/              # Definições TypeScript
│   ├── chat.ts
│   └── auth.ts
├── App.tsx            # Componente principal
├── main.tsx           # Ponto de entrada
└── index.css          # Estilos globais
```

## 🔧 Personalização

### Alterar estilos:
- Edite `src/App.css` para modificar a aparência
- Ajuste cores, fontes e layout conforme necessário

### Modificar comportamento:
- Edite `src/services/webhookService.ts` para alterar a lógica de webhook
- Modifique `src/App.tsx` para adicionar novas funcionalidades

## 🐛 Solução de Problemas

### Erro de CORS:
- Use um webhook que aceite requisições do seu domínio
- Configure headers apropriados no webhook

### Webhook não responde:
- Verifique se a URL está correta
- Teste a URL em um cliente HTTP como Postman
- Verifique logs do servidor webhook

### Mensagens não aparecem:
- Verifique o console do navegador para erros
- Confirme se o webhook está funcionando
- Teste com uma URL de webhook válida

## 📄 Licença

Este projeto é open source e está disponível sob a licença MIT. 