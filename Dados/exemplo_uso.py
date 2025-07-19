#!/usr/bin/env python3
"""
Exemplo prático de uso do VideoAnalyzer
"""

from video_analyzer import VideoAnalyzer
import os

def exemplo_basico():
    """Exemplo básico de uso"""
    print("=== EXEMPLO BÁSICO ===")
    
    # Criar instância do analisador
    analyzer = VideoAnalyzer()
    
    # ID do arquivo do Google Drive (substitua pelo seu)
    file_id = "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
    
    # Analisar o vídeo
    results = analyzer.analyze_video(file_id, output_dir="exemplo_output")
    
    if results:
        print("\n✅ Análise concluída com sucesso!")
        print(f"📝 Transcrição: {len(results['transcript'])} caracteres")
        print(f"📄 Descrição: {len(results['description'])} caracteres")
        
        # Mostrar parte da transcrição
        print("\n📋 Transcrição (primeiros 200 caracteres):")
        print(results['transcript'][:200] + "...")
        
        # Mostrar descrição
        print("\n📖 Descrição:")
        print(results['description'])
    else:
        print("❌ Erro na análise do vídeo")

def exemplo_multiplos_videos():
    """Exemplo com múltiplos vídeos"""
    print("\n=== EXEMPLO MÚLTIPLOS VÍDEOS ===")
    
    # Lista de IDs de vídeos (substitua pelos seus)
    video_ids = [
        "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
        # "outro_id_aqui",
        # "mais_um_id_aqui"
    ]
    
    analyzer = VideoAnalyzer()
    
    for i, file_id in enumerate(video_ids, 1):
        print(f"\n🎬 Processando vídeo {i}/{len(video_ids)}")
        print(f"ID: {file_id}")
        
        output_dir = f"video_{i}_output"
        results = analyzer.analyze_video(file_id, output_dir)
        
        if results:
            print(f"✅ Vídeo {i} processado com sucesso")
        else:
            print(f"❌ Erro no vídeo {i}")

def exemplo_personalizado():
    """Exemplo com configurações personalizadas"""
    print("\n=== EXEMPLO PERSONALIZADO ===")
    
    analyzer = VideoAnalyzer()
    
    # Configurações personalizadas
    file_id = "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
    output_dir = "analise_personalizada"
    
    # Criar diretório personalizado
    os.makedirs(output_dir, exist_ok=True)
    
    # Baixar vídeo
    video_path = os.path.join(output_dir, "meu_video.mp4")
    if analyzer.download_video_from_drive(file_id, video_path):
        print("✅ Vídeo baixado")
        
        # Extrair áudio
        audio_path = os.path.join(output_dir, "meu_audio.mp3")
        if analyzer.extract_audio_from_video(video_path, audio_path):
            print("✅ Áudio extraído")
            
            # Transcrever
            transcript = analyzer.transcribe_audio(audio_path)
            if transcript:
                print("✅ Transcrição concluída")
                
                # Descrição personalizada
                description = analyzer.describe_content(transcript)
                if description:
                    print("✅ Descrição gerada")
                    
                    # Salvar resultados personalizados
                    import json
                    results = {
                        "video_id": file_id,
                        "transcript": transcript,
                        "description": description,
                        "metadata": {
                            "video_path": video_path,
                            "audio_path": audio_path,
                            "output_dir": output_dir
                        }
                    }
                    
                    results_path = os.path.join(output_dir, "resultados_personalizados.json")
                    with open(results_path, 'w', encoding='utf-8') as f:
                        json.dump(results, f, ensure_ascii=False, indent=2)
                    
                    print(f"✅ Resultados salvos em: {results_path}")
                else:
                    print("❌ Erro na descrição")
            else:
                print("❌ Erro na transcrição")
        else:
            print("❌ Erro na extração de áudio")
    else:
        print("❌ Erro no download")

def main():
    """Função principal com menu de exemplos"""
    print("🎬 ANALISADOR DE VÍDEO - EXEMPLOS DE USO")
    print("=" * 50)
    
    while True:
        print("\nEscolha um exemplo:")
        print("1. Exemplo básico")
        print("2. Múltiplos vídeos")
        print("3. Configurações personalizadas")
        print("4. Sair")
        
        escolha = input("\nDigite sua escolha (1-4): ").strip()
        
        if escolha == "1":
            exemplo_basico()
        elif escolha == "2":
            exemplo_multiplos_videos()
        elif escolha == "3":
            exemplo_personalizado()
        elif escolha == "4":
            print("👋 Até logo!")
            break
        else:
            print("❌ Escolha inválida. Tente novamente.")

if __name__ == "__main__":
    main() 