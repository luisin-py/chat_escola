#!/usr/bin/env python3
"""
Script para configurar credenciais do Google Drive
"""

import os
import json

def create_credentials_file():
    """Cria arquivo de credenciais com valores do usuário"""
    
    print("🔧 CONFIGURAÇÃO DE CREDENCIAIS DO GOOGLE DRIVE")
    print("=" * 50)
    
    print("\nPara obter suas credenciais:")
    print("1. Acesse: https://console.cloud.google.com/")
    print("2. Crie um projeto ou selecione um existente")
    print("3. Ative a Google Drive API")
    print("4. Crie credenciais OAuth 2.0")
    print("5. Baixe o arquivo JSON")
    
    print("\n" + "=" * 50)
    
    # Solicitar informações do usuário
    client_id = input("Digite o Client ID (ex: 123456789-abcdefghijklmnop.apps.googleusercontent.com): ").strip()
    project_id = input("Digite o Project ID: ").strip()
    client_secret = input("Digite o Client Secret: ").strip()
    
    if not client_id or not project_id or not client_secret:
        print("❌ Todas as informações são obrigatórias!")
        return False
    
    # Criar estrutura de credenciais
    credentials = {
        "installed": {
            "client_id": client_id,
            "project_id": project_id,
            "auth_uri": "https://accounts.google.com/o/oauth2/auth",
            "token_uri": "https://oauth2.googleapis.com/token",
            "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
            "client_secret": client_secret,
            "redirect_uris": ["http://localhost"]
        }
    }
    
    # Salvar arquivo
    try:
        with open('credentials.json', 'w') as f:
            json.dump(credentials, f, indent=2)
        
        print("\n✅ Arquivo credentials.json criado com sucesso!")
        print("📁 Localização: credentials.json")
        
        return True
        
    except Exception as e:
        print(f"❌ Erro ao criar arquivo: {e}")
        return False

def check_existing_credentials():
    """Verifica se já existem arquivos de credenciais"""
    
    files = ['credentials.json', 'google_credentials.json']
    existing_files = []
    
    for file in files:
        if os.path.exists(file):
            existing_files.append(file)
    
    if existing_files:
        print("📁 Arquivos de credenciais encontrados:")
        for file in existing_files:
            print(f"  - {file}")
        
        choice = input("\nDeseja criar um novo arquivo? (s/n): ").strip().lower()
        if choice == 's':
            return create_credentials_file()
        else:
            print("✅ Usando arquivos existentes")
            return True
    else:
        print("📁 Nenhum arquivo de credenciais encontrado")
        return create_credentials_file()

def main():
    """Função principal"""
    
    print("🎬 CONFIGURADOR DE CREDENCIAIS - VIDEO ANALYZER")
    print("=" * 60)
    
    if check_existing_credentials():
        print("\n✅ Configuração concluída!")
        print("\nPróximos passos:")
        print("1. Execute: python video_analyzer_v2.py")
        print("2. Autorize o aplicativo no Google")
        print("3. Substitua o ID do arquivo do Google Drive")
    else:
        print("\n❌ Falha na configuração")

if __name__ == "__main__":
    main() 