#!/usr/bin/env python3
"""
Analisador de Vídeos Locais com OpenAI
Analisa vídeos de uma pasta local, extrai áudio e gera transcrição e descrição
"""

import os
import glob
from moviepy.editor import VideoFileClip
import openai
from dotenv import load_dotenv
import json
from datetime import datetime

# Carregar variáveis de ambiente
load_dotenv()

class LocalVideoAnalyzer:
    def __init__(self):
        """Inicializa o analisador de vídeo local"""
        self.openai_client = openai.OpenAI(api_key=os.getenv('OPENAI_API_KEY'))
        
    def get_video_files(self, folder_path="videos"):
        """Lista todos os arquivos de vídeo na pasta"""
        video_extensions = ['*.mp4', '*.avi', '*.mov', '*.mkv', '*.wmv', '*.flv', '*.webm']
        video_files = []
        
        for extension in video_extensions:
            pattern = os.path.join(folder_path, extension)
            video_files.extend(glob.glob(pattern))
            # Também procurar por extensões maiúsculas
            pattern_upper = os.path.join(folder_path, extension.upper())
            video_files.extend(glob.glob(pattern_upper))
        
        return sorted(video_files)
    
    def extract_audio_from_video(self, video_path, audio_path):
        """Extrai o áudio de um arquivo de vídeo"""
        try:
            print(f"🎬 Processando: {os.path.basename(video_path)}")
            video = VideoFileClip(video_path)
            audio = video.audio
            
            if audio is None:
                print(f"⚠️  Aviso: {os.path.basename(video_path)} não tem áudio")
                video.close()
                return False
            
            audio.write_audiofile(audio_path, verbose=False, logger=None)
            video.close()
            audio.close()
            
            print(f"✅ Áudio extraído: {os.path.basename(audio_path)}")
            return True
            
        except Exception as e:
            print(f"❌ Erro ao extrair áudio de {os.path.basename(video_path)}: {e}")
            return False
    
    def transcribe_audio(self, audio_path):
        """Transcreve o áudio usando OpenAI Whisper"""
        try:
            with open(audio_path, "rb") as audio_file:
                transcript = self.openai_client.audio.transcriptions.create(
                    model="whisper-1",
                    file=audio_file,
                    response_format="text"
                )
            print(f"✅ Transcrição concluída: {os.path.basename(audio_path)}")
            return transcript
        except Exception as e:
            print(f"❌ Erro na transcrição de {os.path.basename(audio_path)}: {e}")
            return None
    
    def describe_content(self, transcript, video_name):
        """Gera uma descrição do conteúdo usando OpenAI GPT"""
        try:
            prompt = f"""
            Analise a seguinte transcrição de áudio do vídeo "{video_name}" e forneça uma descrição detalhada do conteúdo:
            
            Transcrição: {transcript}
            
            Por favor, forneça:
            1. Um resumo geral do conteúdo
            2. Os principais tópicos discutidos
            3. O tom e estilo da comunicação
            4. Qualquer informação importante ou pontos-chave
            5. A duração estimada baseada no conteúdo
            
            Responda em português brasileiro.
            """
            
            response = self.openai_client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "Você é um assistente especializado em análise de conteúdo de áudio e vídeo."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=1000,
                temperature=0.7
            )
            
            description = response.choices[0].message.content
            print(f"✅ Descrição gerada: {video_name}")
            return description
            
        except Exception as e:
            print(f"❌ Erro ao gerar descrição para {video_name}: {e}")
            return None
    
    def analyze_single_video(self, video_path, output_dir="output"):
        """Analisa um único vídeo"""
        
        # Criar diretório de saída se não existir
        os.makedirs(output_dir, exist_ok=True)
        
        # Nome do arquivo sem extensão
        video_name = os.path.splitext(os.path.basename(video_path))[0]
        
        # Caminhos dos arquivos
        audio_path = os.path.join(output_dir, f"{video_name}_audio.mp3")
        
        print(f"\n🎬 === ANALISANDO: {video_name} ===")
        
        # 1. Extrair áudio
        if not self.extract_audio_from_video(video_path, audio_path):
            return None
        
        # 2. Transcrever áudio
        transcript = self.transcribe_audio(audio_path)
        if not transcript:
            return None
        
        # 3. Gerar descrição
        description = self.describe_content(transcript, video_name)
        if not description:
            return None
        
        # 4. Salvar resultados
        results = {
            "video_name": video_name,
            "video_path": video_path,
            "audio_path": audio_path,
            "transcript": transcript,
            "description": description,
            "analysis_date": datetime.now().isoformat()
        }
        
        results_path = os.path.join(output_dir, f"{video_name}_results.json")
        with open(results_path, 'w', encoding='utf-8') as f:
            json.dump(results, f, ensure_ascii=False, indent=2)
        
        print(f"✅ Resultados salvos: {results_path}")
        
        return results
    
    def analyze_all_videos(self, videos_folder="videos", output_dir="output"):
        """Analisa todos os vídeos na pasta"""
        
        print("🎬 === ANALISADOR DE VÍDEOS LOCAIS ===")
        print(f"📁 Pasta de vídeos: {videos_folder}")
        print(f"📁 Pasta de saída: {output_dir}")
        
        # Verificar se a pasta existe
        if not os.path.exists(videos_folder):
            print(f"❌ Pasta '{videos_folder}' não encontrada!")
            print("Criando pasta...")
            os.makedirs(videos_folder, exist_ok=True)
            print(f"✅ Pasta '{videos_folder}' criada!")
            print("Adicione seus vídeos nesta pasta e execute novamente.")
            return []
        
        # Listar vídeos
        video_files = self.get_video_files(videos_folder)
        
        if not video_files:
            print(f"❌ Nenhum vídeo encontrado na pasta '{videos_folder}'")
            print("Formatos suportados: .mp4, .avi, .mov, .mkv, .wmv, .flv, .webm")
            return []
        
        print(f"\n📋 Encontrados {len(video_files)} vídeo(s):")
        for i, video in enumerate(video_files, 1):
            print(f"  {i}. {os.path.basename(video)}")
        
        # Analisar cada vídeo
        results = []
        for i, video_path in enumerate(video_files, 1):
            print(f"\n🔄 Processando vídeo {i}/{len(video_files)}")
            
            result = self.analyze_single_video(video_path, output_dir)
            if result:
                results.append(result)
                print(f"✅ Vídeo {i} analisado com sucesso!")
            else:
                print(f"❌ Falha na análise do vídeo {i}")
        
        # Salvar resumo geral
        if results:
            summary = {
                "total_videos": len(video_files),
                "successful_analyses": len(results),
                "failed_analyses": len(video_files) - len(results),
                "analysis_date": datetime.now().isoformat(),
                "videos_analyzed": [r["video_name"] for r in results]
            }
            
            summary_path = os.path.join(output_dir, "analysis_summary.json")
            with open(summary_path, 'w', encoding='utf-8') as f:
                json.dump(summary, f, ensure_ascii=False, indent=2)
            
            print(f"\n📊 Resumo salvo em: {summary_path}")
        
        return results

def main():
    """Função principal"""
    
    # Verificar se a chave da OpenAI está configurada
    if not os.getenv('OPENAI_API_KEY'):
        print("❌ ERRO: OPENAI_API_KEY não encontrada no arquivo .env")
        print("Por favor, crie um arquivo .env com sua chave da OpenAI")
        return
    
    # Criar analisador
    analyzer = LocalVideoAnalyzer()
    
    # Analisar todos os vídeos
    results = analyzer.analyze_all_videos()
    
    if results:
        print(f"\n🎉 ANÁLISE CONCLUÍDA!")
        print(f"✅ {len(results)} vídeo(s) analisado(s) com sucesso")
        print(f"📁 Resultados salvos na pasta 'output'")
        
        # Mostrar resumo dos resultados
        print("\n📋 RESUMO DOS RESULTADOS:")
        for i, result in enumerate(results, 1):
            print(f"\n{i}. {result['video_name']}")
            print(f"   Transcrição: {len(result['transcript'])} caracteres")
            print(f"   Descrição: {len(result['description'])} caracteres")
    else:
        print("\n❌ Nenhum vídeo foi analisado com sucesso")

if __name__ == "__main__":
    main() 