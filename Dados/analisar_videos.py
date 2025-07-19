#!/usr/bin/env python3
"""
Script simples para analisar vídeos da pasta local
"""

import os
import shutil
from local_video_analyzer import LocalVideoAnalyzer

def main():
    """Interface principal para análise de vídeos"""
    
    print("🎬 ANALISADOR DE VÍDEOS LOCAIS")
    print("=" * 40)
    
    # Verificar se a chave da OpenAI está configurada
    if not os.getenv('OPENAI_API_KEY'):
        print("❌ ERRO: OPENAI_API_KEY não encontrada no arquivo .env")
        print("Por favor, crie um arquivo .env com sua chave da OpenAI")
        return
    
    # Verificar pasta de vídeos
    videos_folder = "videos"
    if not os.path.exists(videos_folder):
        print(f"📁 Criando pasta '{videos_folder}'...")
        os.makedirs(videos_folder, exist_ok=True)
        print(f"✅ Pasta '{videos_folder}' criada!")
    
    # Listar vídeos existentes
    analyzer = LocalVideoAnalyzer()
    video_files = analyzer.get_video_files(videos_folder)
    
    if not video_files:
        print(f"\n📁 Pasta '{videos_folder}' está vazia!")
        print("📋 Para usar o sistema:")
        print("1. Adicione seus vídeos na pasta 'videos'")
        print("2. Formatos suportados: .mp4, .avi, .mov, .mkv, .wmv, .flv, .webm")
        print("3. Execute este script novamente")
        
        # Perguntar se quer adicionar vídeos de exemplo
        choice = input("\nDeseja que eu crie um vídeo de exemplo para teste? (s/n): ").strip().lower()
        if choice == 's':
            create_sample_video()
        return
    
    print(f"\n📋 Encontrados {len(video_files)} vídeo(s):")
    for i, video in enumerate(video_files, 1):
        size_mb = os.path.getsize(video) / (1024 * 1024)
        print(f"  {i}. {os.path.basename(video)} ({size_mb:.1f} MB)")
    
    # Perguntar se quer analisar
    choice = input(f"\nDeseja analisar todos os {len(video_files)} vídeo(s)? (s/n): ").strip().lower()
    if choice != 's':
        print("❌ Análise cancelada")
        return
    
    # Executar análise
    print("\n🚀 Iniciando análise...")
    results = analyzer.analyze_all_videos(videos_folder, "output")
    
    if results:
        print(f"\n🎉 ANÁLISE CONCLUÍDA!")
        print(f"✅ {len(results)} vídeo(s) analisado(s) com sucesso")
        print(f"📁 Resultados salvos na pasta 'output'")
        
        # Mostrar onde estão os resultados
        print("\n📋 ARQUIVOS GERADOS:")
        output_dir = "output"
        if os.path.exists(output_dir):
            for file in os.listdir(output_dir):
                if file.endswith('.json'):
                    print(f"  📄 {file}")
                elif file.endswith('.mp3'):
                    print(f"  🎵 {file}")
        
        # Perguntar se quer ver os resultados
        choice = input("\nDeseja ver um resumo dos resultados? (s/n): ").strip().lower()
        if choice == 's':
            show_results_summary(results)
    else:
        print("\n❌ Nenhum vídeo foi analisado com sucesso")

def create_sample_video():
    """Cria um vídeo de exemplo para teste"""
    try:
        # Criar um arquivo de texto com instruções
        sample_file = os.path.join("videos", "INSTRUCOES.txt")
        with open(sample_file, 'w', encoding='utf-8') as f:
            f.write("""INSTRUÇÕES PARA ADICIONAR VÍDEOS:

1. Adicione seus arquivos de vídeo nesta pasta
2. Formatos suportados: .mp4, .avi, .mov, .mkv, .wmv, .flv, .webm
3. Execute o script novamente

Exemplo de nomes de arquivo:
- video1.mp4
- aula_matematica.avi
- apresentacao.mov

O sistema irá:
- Extrair o áudio de cada vídeo
- Transcrever o áudio usando OpenAI Whisper
- Gerar uma descrição detalhada do conteúdo
- Salvar os resultados na pasta 'output'
""")
        print("✅ Arquivo de instruções criado em 'videos/INSTRUCOES.txt'")
    except Exception as e:
        print(f"❌ Erro ao criar arquivo de instruções: {e}")

def show_results_summary(results):
    """Mostra um resumo dos resultados"""
    print("\n📊 RESUMO DOS RESULTADOS:")
    print("=" * 50)
    
    for i, result in enumerate(results, 1):
        print(f"\n{i}. {result['video_name']}")
        print(f"   📝 Transcrição: {len(result['transcript'])} caracteres")
        print(f"   📄 Descrição: {len(result['description'])} caracteres")
        
        # Mostrar parte da transcrição
        transcript_preview = result['transcript'][:100] + "..." if len(result['transcript']) > 100 else result['transcript']
        print(f"   🎯 Transcrição: {transcript_preview}")
        
        # Mostrar parte da descrição
        description_preview = result['description'][:150] + "..." if len(result['description']) > 150 else result['description']
        print(f"   📖 Descrição: {description_preview}")

if __name__ == "__main__":
    main() 