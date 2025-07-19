# 🔧 Guia para Configurar Credenciais do Google Drive

## Problema Atual
O sistema está tentando usar credenciais de outro projeto seu. Vamos criar credenciais específicas para este projeto.

## Solução

### Opção 1: Usar o Script Automático
```bash
python setup_credentials.py
```

### Opção 2: Configuração Manual

#### Passo 1: Acessar Google Cloud Console
1. Vá para: https://console.cloud.google.com/
2. Faça login com sua conta Google

#### Passo 2: Criar Novo Projeto
1. Clique em "Selecionar projeto" no topo
2. Clique em "Novo projeto"
3. Nome: "Video Analyzer" (ou outro nome)
4. Clique em "Criar"

#### Passo 3: Ativar Google Drive API
1. No menu lateral: "APIs e serviços" → "Biblioteca"
2. Procure por "Google Drive API"
3. Clique e depois "Ativar"

#### Passo 4: Criar Credenciais
1. Menu lateral: "APIs e serviços" → "Credenciais"
2. Clique "Criar credenciais" → "ID do cliente OAuth"
3. Selecione "Aplicativo de desktop"
4. Nome: "Video Analyzer Desktop"
5. Clique "Criar"

#### Passo 5: Baixar Credenciais
1. Após criar, clique em "Baixar JSON"
2. Renomeie o arquivo para `credentials.json`
3. Mova para a pasta do projeto

#### Passo 6: Configurar Tela de Consentimento (se necessário)
Se aparecer aviso sobre tela de consentimento:
1. Clique em "Configurar tela de consentimento"
2. Selecione "Externo"
3. Preencha:
   - Nome do aplicativo: "Video Analyzer"
   - Email de suporte: seu email
   - Email de contato: seu email
4. Clique "Salvar e continuar" nas próximas telas

## Estrutura do Arquivo credentials.json

O arquivo deve ter esta estrutura:
```json
{
  "installed": {
    "client_id": "SEU_CLIENT_ID_REAL.apps.googleusercontent.com",
    "project_id": "seu-projeto-real",
    "auth_uri": "https://accounts.google.com/o/oauth2/auth",
    "token_uri": "https://oauth2.googleapis.com/token",
    "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
    "client_secret": "SEU_CLIENT_SECRET_REAL",
    "redirect_uris": ["http://localhost"]
  }
}
```

## Teste da Configuração

Após criar o arquivo `credentials.json`:

```bash
python video_analyzer_v2.py
```

O sistema deve:
1. ✅ Reconhecer o arquivo de credenciais
2. 🔄 Abrir navegador para autorização
3. ✅ Salvar token de acesso
4. 🔄 Pedir ID do arquivo do Google Drive

## Próximos Passos

1. **Execute o script de configuração:**
   ```bash
   python setup_credentials.py
   ```

2. **Ou crie manualmente o arquivo `credentials.json`** com suas credenciais reais

3. **Teste o sistema:**
   ```bash
   python video_analyzer_v2.py
   ```

4. **Substitua o ID do arquivo** no código quando solicitado

## Solução de Problemas

### Erro: "Arquivo de credenciais não encontrado"
- Verifique se o arquivo `credentials.json` existe na pasta
- Confirme se o nome está correto

### Erro: "Client ID inválido"
- Use as credenciais do projeto correto
- Verifique se o Client ID está completo

### Erro de autorização
- Certifique-se de que a Google Drive API está ativada
- Verifique se as credenciais são do projeto correto 