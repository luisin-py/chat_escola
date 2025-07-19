#!/usr/bin/env python3
"""
Script avançado para procurar vídeos em várias pastas do sistema
"""

import os
import glob
import shutil
from pathlib import Path

def find_videos_in_directory(directory, extensions=['*.mp4', '*.avi', '*.mov', '*.mkv', '*.wmv', '*.flv', '*.webm']):
    """Encontra vídeos em um diretório"""
    videos = []
    if os.path.exists(directory):
        for ext in extensions:
            pattern = os.path.join(directory, ext)
            videos.extend(glob.glob(pattern))
            # Também procurar por extensões maiúsculas
            pattern_upper = os.path.join(directory, ext.upper())
            videos.extend(glob.glob(pattern_upper))
    return videos

def main():
    """Função principal"""
    print("🔍 PROCURANDO VÍDEOS NO SISTEMA (AVANÇADO)")
    print("=" * 50)
    
    # Verificar se a pasta videos existe
    videos_folder = "videos"
    if not os.path.exists(videos_folder):
        os.makedirs(videos_folder, exist_ok=True)
        print(f"✅ Pasta '{videos_folder}' criada")
    
    # Lista de pastas para procurar
    search_paths = [
        os.path.expanduser("~/Desktop"),
        os.path.expanduser("~/Downloads"),
        os.path.expanduser("~/Documents"),
        os.path.expanduser("~/Videos"),
        os.path.expanduser("~/Pictures"),
        os.path.expanduser("~/Music"),
        "C:/Users/user/Desktop",
        "C:/Users/user/Downloads",
        "C:/Users/user/Documents",
        "C:/Users/user/Videos",
        "C:/Users/user/Pictures",
        "C:/Users/user/Music"
    ]
    
    all_videos = []
    
    for path in search_paths:
        if os.path.exists(path):
            print(f"\n📁 Procurando em: {path}")
            videos = find_videos_in_directory(path)
            if videos:
                print(f"✅ Encontrados {len(videos)} vídeo(s):")
                for video in videos[:3]:  # Mostrar apenas os primeiros 3
                    try:
                        size_mb = os.path.getsize(video) / (1024 * 1024)
                        print(f"  📹 {os.path.basename(video)} ({size_mb:.1f} MB)")
                    except:
                        print(f"  📹 {os.path.basename(video)}")
                
                if len(videos) > 3:
                    print(f"  ... e mais {len(videos) - 3} vídeo(s)")
                
                all_videos.extend(videos)
            else:
                print("❌ Nenhum vídeo encontrado")
    
    if all_videos:
        print(f"\n🎯 TOTAL: {len(all_videos)} vídeo(s) encontrado(s) no sistema")
        
        # Perguntar se quer copiar para a pasta videos
        choice = input(f"\nDeseja copiar vídeos para a pasta '{videos_folder}'? (s/n): ").strip().lower()
        if choice == 's':
            copied_count = 0
            for video in all_videos:
                try:
                    dest = os.path.join(videos_folder, os.path.basename(video))
                    if not os.path.exists(dest):
                        shutil.copy2(video, dest)
                        print(f"✅ Copiado: {os.path.basename(video)}")
                        copied_count += 1
                    else:
                        print(f"⚠️  Arquivo já existe: {os.path.basename(video)}")
                except Exception as e:
                    print(f"❌ Erro ao copiar {os.path.basename(video)}: {e}")
            
            print(f"\n✅ {copied_count} vídeo(s) copiado(s) com sucesso!")
        
        # Verificar vídeos na pasta videos
        print(f"\n📁 Verificando vídeos na pasta '{videos_folder}'...")
        videos_in_folder = find_videos_in_directory(videos_folder)
        
        if videos_in_folder:
            print(f"✅ Encontrados {len(videos_in_folder)} vídeo(s) na pasta '{videos_folder}':")
            for video in videos_in_folder:
                try:
                    size_mb = os.path.getsize(video) / (1024 * 1024)
                    print(f"  📹 {os.path.basename(video)} ({size_mb:.1f} MB)")
                except:
                    print(f"  📹 {os.path.basename(video)}")
            
            # Perguntar se quer analisar
            choice = input(f"\nDeseja analisar estes vídeos agora? (s/n): ").strip().lower()
            if choice == 's':
                print("\n🚀 Executando análise...")
                os.system("python analisar_videos.py")
        else:
            print(f"❌ Nenhum vídeo encontrado na pasta '{videos_folder}'")
    else:
        print("\n❌ Nenhum vídeo encontrado no sistema!")
        print("\n💡 Dicas:")
        print("1. Verifique se você tem vídeos em outras pastas")
        print("2. Adicione vídeos manualmente na pasta 'videos'")
        print("3. Execute 'python analisar_videos.py' quando tiver vídeos")
        
        # Perguntar se quer criar um vídeo de teste
        choice = input("\nDeseja que eu crie um arquivo de teste para verificar o sistema? (s/n): ").strip().lower()
        if choice == 's':
            create_test_file()

def create_test_file():
    """Cria um arquivo de teste para verificar o sistema"""
    try:
        test_file = os.path.join("videos", "TESTE_SISTEMA.txt")
        with open(test_file, 'w', encoding='utf-8') as f:
            f.write("""TESTE DO SISTEMA DE ANÁLISE DE VÍDEOS

Este arquivo foi criado para testar se o sistema está funcionando.

Para testar com um vídeo real:
1. Adicione um arquivo .mp4, .avi, .mov, .mkv, .wmv, .flv ou .webm na pasta 'videos'
2. Execute: python analisar_videos.py
3. O sistema irá:
   - Extrair o áudio do vídeo
   - Transcrever usando OpenAI Whisper
   - Gerar descrição usando OpenAI GPT
   - Salvar resultados na pasta 'output'

Formatos suportados:
- MP4 (.mp4)
- AVI (.avi)
- MOV (.mov)
- MKV (.mkv)
- WMV (.wmv)
- FLV (.flv)
- WebM (.webm)
""")
        print("✅ Arquivo de teste criado em 'videos/TESTE_SISTEMA.txt'")
        print("📁 Agora adicione um vídeo real na pasta 'videos' e execute 'python analisar_videos.py'")
    except Exception as e:
        print(f"❌ Erro ao criar arquivo de teste: {e}")

if __name__ == "__main__":
    main() 