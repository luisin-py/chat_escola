# 💬 Chat Escola

Um chat moderno em TypeScript para comunicação escolar com interface intuitiva e design responsivo.

> **Atualização**: Projeto migrado para branch main - deploy otimizado para Netlify

## 🚀 Funcionalidades

- **Sistema de login**: Autenticação simples com email
- **Interface moderna**: Design responsivo e intuitivo
- **Chat simulado**: Respostas automáticas para demonstração
- **Identificação do usuário**: Email é usado para identificar o usuário
- **Tempo real**: Atualizações automáticas e scroll suave
- **Design responsivo**: Funciona perfeitamente em desktop e mobile

## 🛠️ Tecnologias

- **React 18** com TypeScript
- **Vite** para build e desenvolvimento
- **CSS moderno** com gradientes e animações
- **Interface intuitiva** com feedback visual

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

## 📱 Como usar

1. **Faça login**: Insira seu email para começar
2. **Envie mensagens**: Digite sua mensagem e pressione Enter ou clique no botão de enviar
3. **Veja as respostas**: As mensagens aparecem como uma conversa em tempo real
4. **Simulação**: O chat simula respostas automáticas para demonstração

## 🎨 Características da Interface

- **Design responsivo**: Funciona em desktop e mobile
- **Animações suaves**: Transições e hover effects
- **Tema moderno**: Gradientes e sombras elegantes
- **UX intuitiva**: Feedback visual para ações do usuário
- **Cores personalizadas**: Tom de rosa (#f733a1) para elementos principais

## 🔄 Fluxo de Funcionamento

1. **Usuário faz login** → Email é capturado e armazenado
2. **Usuário digita mensagem** → Interface atualiza imediatamente
3. **Simulação de resposta** → Bot responde após delay realista
4. **Conversa continua** → Interface atualiza com nova mensagem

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
│   ├── LoginForm.tsx
│   ├── SiteClubIcon.tsx
│   └── UserInfo.tsx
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
- Edite `src/App.tsx` para adicionar novas funcionalidades
- Implemente integração com serviços de IA reais

## 🐛 Solução de Problemas

### Erro de conexão:
- Verifique se o servidor está rodando
- Recarregue a página se necessário

### Mensagens não aparecem:
- Verifique o console do navegador para erros
- Confirme se o login foi realizado corretamente

## 📄 Licença

Este projeto é open source e está disponível sob a licença MIT. 