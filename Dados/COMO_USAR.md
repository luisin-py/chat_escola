# 🎬 Como Usar o Analisador de Vídeos

## ✅ Sistema Pronto!

O sistema está configurado e funcionando. Agora você pode analisar vídeos da pasta local.

## 📁 Estrutura do Projeto

```
Dados/
├── videos/                    ← Coloque seus vídeos aqui
│   └── INSTRUCOES.txt        ← Instruções criadas
├── output/                    ← Resultados serão salvos aqui
├── local_video_analyzer.py   ← Script principal
├── analisar_videos.py        ← Interface amigável
├── .env                      ← Sua chave da OpenAI
└── outros arquivos...
```

## 🚀 Como Usar

### 1. Adicionar Vídeos
- Coloque seus vídeos na pasta `videos/`
- Formatos suportados: `.mp4`, `.avi`, `.mov`, `.mkv`, `.wmv`, `.flv`, `.webm`

### 2. Executar Análise
```bash
python analisar_videos.py
```

### 3. Seguir as Instruções
- O script mostrará quantos vídeos encontrou
- Confirme se quer analisar todos
- Aguarde o processamento

## 📊 Resultados

Após a análise, você terá na pasta `output/`:

- `video1_results.json` - Transcrição e descrição do vídeo 1
- `video2_results.json` - Transcrição e descrição do vídeo 2
- `video1_audio.mp3` - Áudio extraído do vídeo 1
- `video2_audio.mp3` - Áudio extraído do vídeo 2
- `analysis_summary.json` - Resumo geral da análise

## 📋 Exemplo de Uso

1. **Adicione vídeos na pasta `videos/`:**
   ```
   videos/
   ├── aula_matematica.mp4
   ├── apresentacao.avi
   └── video_teste.mov
   ```

2. **Execute o script:**
   ```bash
   python analisar_videos.py
   ```

3. **Resultado:**
   ```
   📋 Encontrados 3 vídeo(s):
     1. aula_matematica.mp4 (15.2 MB)
     2. apresentacao.avi (8.7 MB)
     3. video_teste.mov (22.1 MB)

   Deseja analisar todos os 3 vídeo(s)? (s/n): s
   ```

4. **Arquivos gerados:**
   ```
   output/
   ├── aula_matematica_results.json
   ├── apresentacao_results.json
   ├── video_teste_results.json
   ├── aula_matematica_audio.mp3
   ├── apresentacao_audio.mp3
   ├── video_teste_audio.mp3
   └── analysis_summary.json
   ```

## 🔧 Scripts Disponíveis

### `analisar_videos.py` (Recomendado)
- Interface amigável
- Mostra progresso
- Confirma antes de analisar
- Exibe resultados

### `local_video_analyzer.py`
- Script direto
- Analisa todos os vídeos automaticamente
- Mais técnico

## 📄 Estrutura dos Resultados

Cada arquivo `*_results.json` contém:

```json
{
  "video_name": "nome_do_video",
  "video_path": "caminho/do/video.mp4",
  "audio_path": "output/nome_do_video_audio.mp3",
  "transcript": "Transcrição completa do áudio...",
  "description": "Descrição detalhada do conteúdo...",
  "analysis_date": "2024-01-15T10:30:00"
}
```

## ⚡ Dicas

1. **Vídeos grandes** podem demorar mais para processar
2. **Qualidade do áudio** afeta a precisão da transcrição
3. **Vídeos sem áudio** serão pulados automaticamente
4. **Resultados são salvos** mesmo se o processo for interrompido

## 🆘 Solução de Problemas

### Erro: "OPENAI_API_KEY não encontrada"
- Verifique se o arquivo `.env` existe
- Confirme se a chave está correta

### Erro: "Nenhum vídeo encontrado"
- Verifique se os vídeos estão na pasta `videos/`
- Confirme se os formatos são suportados

### Erro na transcrição
- Verifique se o vídeo tem áudio
- Confirme se a chave da OpenAI é válida

## 🎯 Próximos Passos

1. **Adicione seus vídeos** na pasta `videos/`
2. **Execute:** `python analisar_videos.py`
3. **Aguarde** o processamento
4. **Verifique** os resultados na pasta `output/`

**O sistema está pronto para uso!** 🚀 