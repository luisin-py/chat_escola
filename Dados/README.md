# Analisador de Vídeo com OpenAI

Este projeto baixa vídeos do Google Drive, extrai o áudio e usa a OpenAI para transcrever e descrever o conteúdo.

## Funcionalidades

- ✅ Download de vídeos do Google Drive
- ✅ Extração de áudio de vídeos
- ✅ Transcrição usando OpenAI Whisper
- ✅ Descrição do conteúdo usando OpenAI GPT
- ✅ Salvamento dos resultados em JSON

## Pré-requisitos

1. **Python 3.8+**
2. **Chave da API da OpenAI**
3. **Credenciais do Google Drive API**

## Instalação

1. **Clone ou baixe os arquivos do projeto**

2. **Instale as dependências:**
```bash
pip install -r requirements.txt
```

3. **Configure as variáveis de ambiente:**
   - Copie `env_example.txt` para `.env`
   - Adicione sua chave da OpenAI:
   ```
   OPENAI_API_KEY=sua_chave_real_aqui
   ```

4. **Configure o Google Drive API:**
   - Acesse [Google Cloud Console](https://console.cloud.google.com/)
   - Crie um projeto ou selecione um existente
   - Ative a Google Drive API
   - Crie credenciais OAuth 2.0
   - Baixe o arquivo `credentials.json` e coloque na pasta do projeto

## Como usar

### 1. Configuração inicial

Primeiro, configure suas credenciais:

```python
# No arquivo video_analyzer.py, substitua:
drive_file_id = "SEU_FILE_ID_AQUI"
```

### 2. Obter o ID do arquivo do Google Drive

1. Abra o arquivo no Google Drive
2. O ID está na URL: `https://drive.google.com/file/d/ID_DO_ARQUIVO/view`
3. Copie o `ID_DO_ARQUIVO`

### 3. Executar o script

```bash
python video_analyzer.py
```

## Estrutura do projeto

```
Dados/
├── video_analyzer.py      # Script principal
├── requirements.txt       # Dependências
├── env_example.txt       # Exemplo de variáveis de ambiente
├── README.md            # Esta documentação
├── credentials.json     # Credenciais do Google Drive (você precisa baixar)
├── .env                # Variáveis de ambiente (você precisa criar)
└── output/             # Pasta com resultados (criada automaticamente)
    ├── video.mp4       # Vídeo baixado
    ├── audio.mp3       # Áudio extraído
    └── results.json    # Resultados da análise
```

## Exemplo de uso programático

```python
from video_analyzer import VideoAnalyzer

# Criar instância do analisador
analyzer = VideoAnalyzer()

# Analisar um vídeo
results = analyzer.analyze_video("ID_DO_ARQUIVO_DO_DRIVE")

if results:
    print("Transcrição:", results['transcript'])
    print("Descrição:", results['description'])
```

## Configuração do Google Drive API

### Passo a passo:

1. **Acesse o Google Cloud Console**
   - Vá para https://console.cloud.google.com/
   - Faça login com sua conta Google

2. **Crie um projeto**
   - Clique em "Selecionar projeto" → "Novo projeto"
   - Dê um nome ao projeto e clique "Criar"

3. **Ative a Google Drive API**
   - No menu lateral, vá em "APIs e serviços" → "Biblioteca"
   - Procure por "Google Drive API"
   - Clique e depois "Ativar"

4. **Crie credenciais**
   - Vá em "APIs e serviços" → "Credenciais"
   - Clique "Criar credenciais" → "ID do cliente OAuth"
   - Selecione "Aplicativo de desktop"
   - Dê um nome e clique "Criar"
   - Baixe o arquivo JSON e renomeie para `credentials.json`

5. **Coloque o arquivo no projeto**
   - Mova o `credentials.json` para a pasta do projeto

## Solução de problemas

### Erro: "OPENAI_API_KEY não encontrada"
- Verifique se o arquivo `.env` existe
- Confirme se a chave está correta

### Erro: "credentials.json não encontrado"
- Baixe as credenciais do Google Cloud Console
- Coloque o arquivo na pasta do projeto

### Erro de autenticação do Google Drive
- Execute o script novamente
- Uma janela do navegador abrirá para autenticação
- Autorize o acesso ao Google Drive

### Erro na transcrição
- Verifique se o arquivo de áudio foi criado corretamente
- Confirme se a chave da OpenAI é válida
- Verifique se o arquivo não está corrompido

## Limitações

- Arquivos de vídeo muito grandes podem demorar para processar
- A qualidade da transcrição depende da qualidade do áudio
- Requer conexão com internet para todas as operações
- Limites de uso da API da OpenAI podem se aplicar

## Contribuição

Sinta-se à vontade para contribuir com melhorias, correções de bugs ou novas funcionalidades!

## Licença

Este projeto é de código aberto e está disponível sob a licença MIT. 