#!/usr/bin/env python3
"""
Script para encontrar vídeos no sistema e movê-los para a pasta videos
"""

import os
import glob
import shutil
from pathlib import Path

def find_videos_in_directory(directory, extensions=['*.mp4', '*.avi', '*.mov', '*.mkv', '*.wmv', '*.flv', '*.webm']):
    """Encontra vídeos em um diretório"""
    videos = []
    for ext in extensions:
        pattern = os.path.join(directory, ext)
        videos.extend(glob.glob(pattern))
        # Também procurar por extensões maiúsculas
        pattern_upper = os.path.join(directory, ext.upper())
        videos.extend(glob.glob(pattern_upper))
    return videos

def find_videos_recursive(start_path, extensions=['*.mp4', '*.avi', '*.mov', '*.mkv', '*.wmv', '*.flv', '*.webm']):
    """Encontra vídeos recursivamente em um diretório"""
    videos = []
    for root, dirs, files in os.walk(start_path):
        for ext in extensions:
            pattern = os.path.join(root, ext)
            videos.extend(glob.glob(pattern))
            # Também procurar por extensões maiúsculas
            pattern_upper = os.path.join(root, ext.upper())
            videos.extend(glob.glob(pattern_upper))
    return videos

def main():
    """Função principal"""
    print("🔍 PROCURANDO VÍDEOS NO SISTEMA")
    print("=" * 40)
    
    # Verificar se a pasta videos existe
    videos_folder = "videos"
    if not os.path.exists(videos_folder):
        os.makedirs(videos_folder, exist_ok=True)
        print(f"✅ Pasta '{videos_folder}' criada")
    
    # Procurar vídeos na pasta atual
    print("\n📁 Procurando vídeos na pasta atual...")
    current_videos = find_videos_in_directory(".")
    
    if current_videos:
        print(f"✅ Encontrados {len(current_videos)} vídeo(s) na pasta atual:")
        for video in current_videos:
            size_mb = os.path.getsize(video) / (1024 * 1024)
            print(f"  📹 {video} ({size_mb:.1f} MB)")
        
        # Perguntar se quer mover para a pasta videos
        choice = input(f"\nDeseja mover estes vídeos para a pasta '{videos_folder}'? (s/n): ").strip().lower()
        if choice == 's':
            for video in current_videos:
                try:
                    dest = os.path.join(videos_folder, os.path.basename(video))
                    shutil.move(video, dest)
                    print(f"✅ Movido: {os.path.basename(video)}")
                except Exception as e:
                    print(f"❌ Erro ao mover {video}: {e}")
    else:
        print("❌ Nenhum vídeo encontrado na pasta atual")
    
    # Procurar vídeos na pasta Desktop
    desktop_path = os.path.expanduser("~/Desktop")
    if os.path.exists(desktop_path):
        print(f"\n📁 Procurando vídeos no Desktop...")
        desktop_videos = find_videos_in_directory(desktop_path)
        
        if desktop_videos:
            print(f"✅ Encontrados {len(desktop_videos)} vídeo(s) no Desktop:")
            for video in desktop_videos[:5]:  # Mostrar apenas os primeiros 5
                size_mb = os.path.getsize(video) / (1024 * 1024)
                print(f"  📹 {os.path.basename(video)} ({size_mb:.1f} MB)")
            
            if len(desktop_videos) > 5:
                print(f"  ... e mais {len(desktop_videos) - 5} vídeo(s)")
            
            choice = input(f"\nDeseja copiar vídeos do Desktop para a pasta '{videos_folder}'? (s/n): ").strip().lower()
            if choice == 's':
                for video in desktop_videos:
                    try:
                        dest = os.path.join(videos_folder, os.path.basename(video))
                        if not os.path.exists(dest):
                            shutil.copy2(video, dest)
                            print(f"✅ Copiado: {os.path.basename(video)}")
                        else:
                            print(f"⚠️  Arquivo já existe: {os.path.basename(video)}")
                    except Exception as e:
                        print(f"❌ Erro ao copiar {video}: {e}")
        else:
            print("❌ Nenhum vídeo encontrado no Desktop")
    
    # Verificar vídeos na pasta videos
    print(f"\n📁 Verificando vídeos na pasta '{videos_folder}'...")
    videos_in_folder = find_videos_in_directory(videos_folder)
    
    if videos_in_folder:
        print(f"✅ Encontrados {len(videos_in_folder)} vídeo(s) na pasta '{videos_folder}':")
        for video in videos_in_folder:
            size_mb = os.path.getsize(video) / (1024 * 1024)
            print(f"  📹 {os.path.basename(video)} ({size_mb:.1f} MB)")
        
        # Perguntar se quer analisar
        choice = input(f"\nDeseja analisar estes vídeos agora? (s/n): ").strip().lower()
        if choice == 's':
            print("\n🚀 Executando análise...")
            os.system("python analisar_videos.py")
    else:
        print(f"❌ Nenhum vídeo encontrado na pasta '{videos_folder}'")
        print("\n💡 Dicas:")
        print("1. Adicione vídeos manualmente na pasta 'videos'")
        print("2. Execute este script novamente para procurar em outras pastas")
        print("3. Execute 'python analisar_videos.py' quando tiver vídeos")

if __name__ == "__main__":
    main() 