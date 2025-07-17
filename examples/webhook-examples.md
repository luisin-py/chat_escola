# Exemplos de Webhooks para o Chat

## 1. Webhook.site (Para Testes)

**Passo a passo:**
1. Acesse https://webhook.site
2. Copie a URL única que aparece na página
3. Cole no campo de configuração do chat
4. Envie mensagens e veja-as aparecer no site

**Vantagens:**
- Gratuito
- Sem configuração
- Visualização em tempo real
- Histórico de mensagens

## 2. Discord Webhook

**Configuração:**
1. Vá para um servidor do Discord
2. Clique com botão direito em um canal
3. Selecione "Editar Canal" → "Integrações" → "Webhooks"
4. Clique em "Novo Webhook"
5. Copie a URL do webhook
6. Cole no chat

**Exemplo de URL:**
```
https://discord.com/api/webhooks/123456789/abcdefghijklmnop
```

## 3. Slack Webhook

**Configuração:**
1. Acesse https://api.slack.com/apps
2. Crie um novo app
3. Ative "Incoming Webhooks"
4. Crie um webhook para um canal
5. Copie a URL fornecida

**Exemplo de URL:**
```
https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXXXXXXXXXX
```

## 4. GitHub Webhook

**Configuração:**
1. Vá para um repositório no GitHub
2. Settings → Webhooks
3. Add webhook
4. Configure a URL do seu servidor
5. Selecione eventos (ex: Issues, Pull requests)

## 5. Zapier Webhook

**Configuração:**
1. Crie uma conta no Zapier
2. Crie um novo Zap
3. Use "Webhooks by Zapier" como trigger
4. Copie a URL do webhook
5. Configure ações (ex: enviar para email, Slack, etc.)

## 6. IFTTT Webhook

**Configuração:**
1. Acesse https://ifttt.com
2. Crie um novo applet
3. Use "Webhooks" como trigger
4. Copie a URL fornecida
5. Configure ações desejadas

## 7. Webhook Simulado (Para Desenvolvimento)

**Código Node.js:**
```javascript
const express = require('express');
const app = express();
const port = 3001;

app.use(express.json());

app.post('/webhook', (req, res) => {
  console.log('Mensagem recebida:', req.body);
  
  // Simula processamento
  setTimeout(() => {
    console.log('Processamento concluído');
  }, 1000);
  
  res.status(200).json({ success: true });
});

app.listen(port, () => {
  console.log(`Webhook rodando em http://localhost:${port}/webhook`);
});
```

**URL para usar no chat:**
```
http://localhost:3001/webhook
```

## 8. Python Flask Webhook

**Código Python:**
```python
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route('/webhook', methods=['POST'])
def webhook():
    data = request.json
    print(f"Mensagem recebida: {data}")
    
    # Processa a mensagem aqui
    response = {
        "status": "success",
        "message": f"Processado: {data.get('message', '')}"
    }
    
    return jsonify(response)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
```

**URL para usar no chat:**
```
http://localhost:5000/webhook
```

## 9. PHP Webhook

**Código PHP:**
```php
<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Log da mensagem
    error_log("Webhook recebido: " . json_encode($input));
    
    // Processa a mensagem
    $response = [
        'status' => 'success',
        'message' => 'Mensagem processada com sucesso',
        'received' => $input
    ];
    
    echo json_encode($response);
} else {
    http_response_code(405);
    echo json_encode(['error' => 'Método não permitido']);
}
?>
```

## 10. Configuração de Headers Personalizados

**Para webhooks que requerem autenticação:**

```javascript
// No webhookService.ts, adicione headers personalizados
const webhookService = new WebhookService(url, {
  'Authorization': 'Bearer seu-token-aqui',
  'X-Custom-Header': 'valor-personalizado'
});
```

## Dicas Importantes

1. **CORS**: Certifique-se de que seu webhook aceite requisições do domínio do chat
2. **HTTPS**: Para produção, use sempre URLs HTTPS
3. **Rate Limiting**: Alguns webhooks têm limites de requisições
4. **Logs**: Mantenha logs das mensagens recebidas
5. **Validação**: Valide sempre os dados recebidos
6. **Segurança**: Use tokens de autenticação quando possível

## Testando Webhooks

1. **Webhook.site**: Melhor para testes iniciais
2. **Postman**: Teste manual de endpoints
3. **cURL**: Teste via linha de comando
4. **Console do navegador**: Verifique erros de rede 