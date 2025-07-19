#!/usr/bin/env python3
"""
Script para analisar TODOS os vídeos da pasta videos de forma completa
Inclui tratamento para vídeos grandes dividindo em partes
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

class AnalisadorCompleto:
    def __init__(self):
        """Inicializa o analisador completo"""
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
    
    def get_video_info(self, video_path):
        """Obtém informações do vídeo"""
        try:
            video = VideoFileClip(video_path)
            duration = video.duration
            video.close()
            return duration
        except Exception as e:
            print(f"❌ Erro ao obter informações do vídeo: {e}")
            return None
    
    def extract_audio_segment(self, video_path, start_time, end_time, output_path):
        """Extrai um segmento de áudio do vídeo"""
        try:
            video = VideoFileClip(video_path)
            segment = video.subclip(start_time, end_time)
            audio = segment.audio
            
            if audio is None:
                print(f"⚠️  Segmento não tem áudio")
                video.close()
                return False
            
            audio.write_audiofile(output_path, verbose=False, logger=None)
            video.close()
            audio.close()
            
            return True
            
        except Exception as e:
            print(f"❌ Erro ao extrair segmento: {e}")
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
            return transcript
        except Exception as e:
            print(f"❌ Erro na transcrição: {e}")
            return None
    
    def describe_content(self, transcript, video_name, segment_info=""):
        """Gera uma descrição do conteúdo"""
        try:
            prompt = f"""
            Analise a seguinte transcrição de áudio do vídeo "{video_name}" {segment_info} e forneça uma descrição detalhada do conteúdo:
            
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
            
            return response.choices[0].message.content
            
        except Exception as e:
            print(f"❌ Erro ao gerar descrição: {e}")
            return None
    
    def analyze_video_complete(self, video_path, output_dir="output"):
        """Analisa um vídeo completo, dividindo em partes se necessário"""
        
        # Criar diretório de saída
        os.makedirs(output_dir, exist_ok=True)
        
        # Nome do arquivo sem extensão
        video_name = os.path.splitext(os.path.basename(video_path))[0]
        
        print(f"\n🎬 === ANALISANDO VÍDEO COMPLETO: {video_name} ===")
        
        # Obter informações do vídeo
        duration = self.get_video_info(video_path)
        if duration is None:
            return None
        
        print(f"📏 Duração total: {duration:.1f} segundos ({duration/60:.1f} minutos)")
        
        # Definir tamanho dos segmentos (10 minutos = 600 segundos)
        segment_duration = 600
        segments = []
        
        # Dividir vídeo em segmentos
        for i in range(0, int(duration), segment_duration):
            start_time = i
            end_time = min(i + segment_duration, duration)
            segments.append((start_time, end_time))
        
        print(f"📋 Dividindo em {len(segments)} segmento(s) de {segment_duration/60:.1f} minutos")
        
        # Analisar cada segmento
        all_transcripts = []
        all_descriptions = []
        
        for i, (start_time, end_time) in enumerate(segments, 1):
            print(f"\n🔄 Processando segmento {i}/{len(segments)} ({start_time/60:.1f}-{end_time/60:.1f} min)")
            
            # Caminho do áudio do segmento
            audio_path = os.path.join(output_dir, f"{video_name}_segment_{i:02d}.mp3")
            
            # Extrair áudio do segmento
            if not self.extract_audio_segment(video_path, start_time, end_time, audio_path):
                continue
            
            # Transcrever segmento
            transcript = self.transcribe_audio(audio_path)
            if not transcript:
                continue
            
            all_transcripts.append(transcript)
            print(f"✅ Segmento {i} transcrito ({len(transcript)} caracteres)")
            
            # Gerar descrição do segmento
            segment_info = f"(segmento {i}: {start_time/60:.1f}-{end_time/60:.1f} min)"
            description = self.describe_content(transcript, video_name, segment_info)
            if description:
                all_descriptions.append(description)
                print(f"✅ Descrição do segmento {i} gerada")
        
        if not all_transcripts:
            print("❌ Nenhum segmento foi transcrito com sucesso")
            return None
        
        # Combinar todas as transcrições
        full_transcript = "\n\n--- SEGMENTO ---\n\n".join(all_transcripts)
        
        # Gerar descrição geral do vídeo completo
        print(f"\n🔄 Gerando descrição geral do vídeo completo...")
        full_description = self.describe_content(full_transcript, video_name, "(vídeo completo)")
        
        # Salvar resultados
        results = {
            "video_name": video_name,
            "video_path": video_path,
            "total_duration": duration,
            "segments_analyzed": len(segments),
            "full_transcript": full_transcript,
            "full_description": full_description,
            "segment_transcripts": all_transcripts,
            "segment_descriptions": all_descriptions,
            "analysis_date": datetime.now().isoformat()
        }
        
        results_path = os.path.join(output_dir, f"{video_name}_complete_results.json")
        with open(results_path, 'w', encoding='utf-8') as f:
            json.dump(results, f, ensure_ascii=False, indent=2)
        
        print(f"✅ Resultados completos salvos: {results_path}")
        
        return results
    
    def analyze_all_videos(self, videos_folder="videos", output_dir="output"):
        """Analisa todos os vídeos na pasta"""
        
        print("🎬 === ANALISADOR COMPLETO DE VÍDEOS ===")
        print(f"📁 Pasta de vídeos: {videos_folder}")
        print(f"📁 Pasta de saída: {output_dir}")
        
        # Verificar se a pasta existe
        if not os.path.exists(videos_folder):
            print(f"❌ Pasta '{videos_folder}' não encontrada!")
            return []
        
        # Listar vídeos
        video_files = self.get_video_files(videos_folder)
        
        if not video_files:
            print(f"❌ Nenhum vídeo encontrado na pasta '{videos_folder}'")
            return []
        
        print(f"\n📋 Encontrados {len(video_files)} vídeo(s):")
        for i, video in enumerate(video_files, 1):
            size_mb = os.path.getsize(video) / (1024 * 1024)
            print(f"  {i}. {os.path.basename(video)} ({size_mb:.1f} MB)")
        
        # Analisar cada vídeo
        results = []
        for i, video_path in enumerate(video_files, 1):
            print(f"\n🔄 Processando vídeo {i}/{len(video_files)}")
            
            result = self.analyze_video_complete(video_path, output_dir)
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
            
            summary_path = os.path.join(output_dir, "complete_analysis_summary.json")
            with open(summary_path, 'w', encoding='utf-8') as f:
                json.dump(summary, f, ensure_ascii=False, indent=2)
            
            print(f"\n📊 Resumo completo salvo em: {summary_path}")
        
        return results

def main():
    """Função principal"""
    
    # Verificar se a chave da OpenAI está configurada
    if not os.getenv('OPENAI_API_KEY'):
        print("❌ ERRO: OPENAI_API_KEY não encontrada no arquivo .env")
        return
    
    # Criar analisador
    analyzer = AnalisadorCompleto()
    
    # Analisar todos os vídeos
    results = analyzer.analyze_all_videos()
    
    if results:
        print(f"\n🎉 ANÁLISE COMPLETA CONCLUÍDA!")
        print(f"✅ {len(results)} vídeo(s) analisado(s) com sucesso")
        print(f"📁 Resultados salvos na pasta 'output'")
        
        # Mostrar resumo dos resultados
        print("\n📋 RESUMO DOS RESULTADOS:")
        for i, result in enumerate(results, 1):
            print(f"\n{i}. {result['video_name']}")
            print(f"   Duração: {result['total_duration']/60:.1f} minutos")
            print(f"   Segmentos: {result['segments_analyzed']}")
            print(f"   Transcrição completa: {len(result['full_transcript'])} caracteres")
            print(f"   Descrição completa: {len(result['full_description'])} caracteres")
    else:
        print("\n❌ Nenhum vídeo foi analisado com sucesso")

if __name__ == "__main__":
    main() 