# Exemplo de Payload do Webhook

## Estrutura do Payload

Quando uma mensagem é enviada via webhook, o payload inclui o email do usuário logado:

```json
{
  "message": "Olá, como você está?",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "sender": "user",
  "userEmail": "usuario@exemplo.com"
}
```

## Campos do Payload

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `message` | string | Texto da mensagem enviada pelo usuário |
| `timestamp` | string | Data e hora da mensagem (ISO 8601) |
| `sender` | string | Sempre "user" para mensagens do usuário |
| `userEmail` | string | Email do usuário logado |

## Exemplos de Uso

### 1. Webhook Luis Automações
```
POST https://webhook.luisautomacoes.store/webhook/chatescola
Content-Type: application/json

{
  "message": "Preciso de ajuda com o projeto",
  "timestamp": "2024-01-15T14:22:30.456Z",
  "sender": "user",
  "userEmail": "joao.silva@empresa.com"
}
```

### 2. Discord Webhook
O Discord receberá a mensagem formatada com o email do usuário.

### 3. Slack Webhook
O Slack receberá a mensagem com informações do usuário.

### 4. Servidor Personalizado

#### Node.js/Express
```javascript
app.post('/webhook', (req, res) => {
  const { message, timestamp, sender, userEmail } = req.body;
  
  console.log(`Mensagem de ${userEmail}: ${message}`);
  
  // Processa a mensagem...
  
  res.status(200).json({ success: true });
});
```

#### Python/Flask
```python
@app.route('/webhook', methods=['POST'])
def webhook():
    data = request.json
    message = data.get('message')
    user_email = data.get('userEmail')
    timestamp = data.get('timestamp')
    
    print(f"Mensagem de {user_email}: {message}")
    
    # Processa a mensagem...
    
    return jsonify({'success': True})
```

#### PHP
```php
<?php
$input = json_decode(file_get_contents('php://input'), true);

$message = $input['message'];
$userEmail = $input['userEmail'];
$timestamp = $input['timestamp'];

error_log("Mensagem de {$userEmail}: {$message}");

// Processa a mensagem...

echo json_encode(['success' => true]);
?>
```

## Vantagens da Inclusão do Email

1. **Identificação do usuário**: Saiba quem enviou cada mensagem
2. **Logs detalhados**: Rastreie mensagens por usuário
3. **Personalização**: Responda de forma personalizada
4. **Analytics**: Analise padrões de uso por usuário
5. **Segurança**: Valide permissões baseadas no email

## Processamento Recomendado

### 1. Validação
```javascript
// Valide se o email é válido
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (!emailRegex.test(userEmail)) {
  return res.status(400).json({ error: 'Email inválido' });
}
```

### 2. Logging
```javascript
// Log estruturado
console.log({
  event: 'message_received',
  userEmail,
  message,
  timestamp
});
```

### 3. Resposta Personalizada
```javascript
// Responda baseado no usuário
const response = `Olá ${userEmail.split('@')[0]}, recebi sua mensagem: "${message}"`;
```

### 4. Armazenamento
```javascript
// Salve no banco de dados
await db.messages.create({
  userEmail,
  message,
  timestamp,
  sender: 'user'
});
```

## Headers da Requisição

```
POST /webhook HTTP/1.1
Host: seu-webhook.com
Content-Type: application/json
User-Agent: Chat-Escola/1.0
```

## Tratamento de Erros

### 1. Email não fornecido
```json
{
  "error": "userEmail é obrigatório",
  "code": "MISSING_EMAIL"
}
```

### 2. Email inválido
```json
{
  "error": "Formato de email inválido",
  "code": "INVALID_EMAIL"
}
```

### 3. Mensagem vazia
```json
{
  "error": "Mensagem não pode estar vazia",
  "code": "EMPTY_MESSAGE"
}
```

## Testando o Webhook

### cURL
```bash
curl -X POST https://seu-webhook.com/endpoint \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Teste de mensagem",
    "timestamp": "2024-01-15T10:30:45.123Z",
    "sender": "user",
    "userEmail": "teste@exemplo.com"
  }'
```

### Postman
1. Método: POST
2. URL: https://seu-webhook.com/endpoint
3. Headers: Content-Type: application/json
4. Body (raw JSON):
```json
{
  "message": "Teste via Postman",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "sender": "user",
  "userEmail": "postman@teste.com"
}
``` 