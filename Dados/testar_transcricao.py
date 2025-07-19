#!/usr/bin/env python3
"""
Script para testar transcrição do áudio já extraído
"""

import os
import openai
from dotenv import load_dotenv
import json

# Carregar variáveis de ambiente
load_dotenv()

def main():
    """Testa transcrição do áudio extraído"""
    
    # Verificar se a chave da OpenAI está configurada
    if not os.getenv('OPENAI_API_KEY'):
        print("❌ ERRO: OPENAI_API_KEY não encontrada no arquivo .env")
        return
    
    # Caminho do áudio extraído
    audio_path = "output/Chat Aula 001 Princípios - Escola Nova Arquitetura (27.02.23)_audio.mp3"
    
    if not os.path.exists(audio_path):
        print(f"❌ Arquivo de áudio não encontrado: {audio_path}")
        return
    
    print(f"🎵 Testando transcrição do áudio: {os.path.basename(audio_path)}")
    
    # Verificar tamanho do arquivo
    file_size = os.path.getsize(audio_path)
    print(f"📏 Tamanho do arquivo: {file_size / 1024 / 1024:.1f} MB")
    
    # Criar cliente OpenAI
    openai_client = openai.OpenAI(api_key=os.getenv('OPENAI_API_KEY'))
    
    try:
        # Transcrever áudio
        print("🔄 Transcrevendo áudio...")
        with open(audio_path, "rb") as audio_file:
            transcript = openai_client.audio.transcriptions.create(
                model="whisper-1",
                file=audio_file,
                response_format="text"
            )
        
        print("✅ Transcrição concluída!")
        print(f"📝 Transcrição ({len(transcript)} caracteres):")
        print("-" * 50)
        print(transcript[:500] + "..." if len(transcript) > 500 else transcript)
        print("-" * 50)
        
        # Gerar descrição
        print("\n🔄 Gerando descrição...")
        prompt = f"""
        Analise a seguinte transcrição de áudio e forneça uma descrição detalhada do conteúdo:
        
        Transcrição: {transcript}
        
        Por favor, forneça:
        1. Um resumo geral do conteúdo
        2. Os principais tópicos discutidos
        3. O tom e estilo da comunicação
        4. Qualquer informação importante ou pontos-chave
        5. A duração estimada baseada no conteúdo
        
        Responda em português brasileiro.
        """
        
        response = openai_client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "Você é um assistente especializado em análise de conteúdo de áudio e vídeo."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=1000,
            temperature=0.7
        )
        
        description = response.choices[0].message.content
        print("✅ Descrição gerada!")
        print(f"📄 Descrição ({len(description)} caracteres):")
        print("-" * 50)
        print(description)
        print("-" * 50)
        
        # Salvar resultados
        results = {
            "video_name": "Chat Aula 001 Princípios - Escola Nova Arquitetura (27.02.23)",
            "audio_path": audio_path,
            "transcript": transcript,
            "description": description,
            "file_size_mb": file_size / 1024 / 1024
        }
        
        results_path = "output/teste_transcricao_results.json"
        with open(results_path, 'w', encoding='utf-8') as f:
            json.dump(results, f, ensure_ascii=False, indent=2)
        
        print(f"\n✅ Resultados salvos em: {results_path}")
        print("🎉 Teste concluído com sucesso!")
        
    except Exception as e:
        print(f"❌ Erro: {e}")

if __name__ == "__main__":
    main() 