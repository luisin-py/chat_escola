import os
import tempfile
import requests
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
from googleapiclient.http import MediaIoBaseDownload
import io
from moviepy.editor import VideoFileClip
import openai
from dotenv import load_dotenv
import json

# Carregar variáveis de ambiente
load_dotenv()

class VideoAnalyzer:
    def __init__(self):
        """Inicializa o analisador de vídeo com configurações da OpenAI e Google Drive"""
        self.openai_client = openai.OpenAI(api_key=os.getenv('OPENAI_API_KEY'))
        self.drive_service = self._setup_google_drive()
        
    def _setup_google_drive(self):
        """Configura o serviço do Google Drive"""
        SCOPES = ['https://www.googleapis.com/auth/drive.readonly']
        creds = None
        
        # Verificar se existe arquivo de token
        if os.path.exists('token.json'):
            creds = Credentials.from_authorized_user_file('token.json', SCOPES)
        
        # Se não há credenciais válidas, fazer login
        if not creds or not creds.valid:
            if creds and creds.expired and creds.refresh_token:
                creds.refresh(Request())
            else:
                # Tentar diferentes nomes de arquivo de credenciais
                credentials_files = ['google_credentials.json', 'credentials.json']
                credentials_file = None
                
                for file in credentials_files:
                    if os.path.exists(file):
                        credentials_file = file
                        break
                
                if not credentials_file:
                    print("ERRO: Arquivo de credenciais não encontrado!")
                    print("Por favor, certifique-se de que um dos seguintes arquivos existe:")
                    for file in credentials_files:
                        print(f"  - {file}")
                    return None
                
                flow = InstalledAppFlow.from_client_secrets_file(credentials_file, SCOPES)
                creds = flow.run_local_server(port=0)
            
            # Salvar credenciais para próxima execução
            with open('token.json', 'w') as token:
                token.write(creds.to_json())
        
        return build('drive', 'v3', credentials=creds)
    
    def download_video_from_drive(self, file_id, output_path):
        """Baixa um vídeo do Google Drive pelo ID do arquivo"""
        try:
            request = self.drive_service.files().get_media(fileId=file_id)
            fh = io.BytesIO()
            downloader = MediaIoBaseDownload(fh, request)
            
            done = False
            while done is False:
                status, done = downloader.next_chunk()
                print(f"Download: {int(status.progress() * 100)}%")
            
            fh.seek(0)
            with open(output_path, 'wb') as f:
                f.write(fh.read())
            
            print(f"Vídeo baixado com sucesso: {output_path}")
            return True
            
        except Exception as e:
            print(f"Erro ao baixar vídeo: {e}")
            return False
    
    def extract_audio_from_video(self, video_path, audio_path):
        """Extrai o áudio de um arquivo de vídeo"""
        try:
            video = VideoFileClip(video_path)
            audio = video.audio
            audio.write_audiofile(audio_path)
            video.close()
            audio.close()
            print(f"Áudio extraído com sucesso: {audio_path}")
            return True
        except Exception as e:
            print(f"Erro ao extrair áudio: {e}")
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
            print("Transcrição concluída com sucesso")
            return transcript
        except Exception as e:
            print(f"Erro na transcrição: {e}")
            return None
    
    def describe_content(self, transcript):
        """Gera uma descrição do conteúdo usando OpenAI GPT"""
        try:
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
            print("Descrição gerada com sucesso")
            return description
            
        except Exception as e:
            print(f"Erro ao gerar descrição: {e}")
            return None
    
    def analyze_video(self, drive_file_id, output_dir="output"):
        """Processo completo: baixa vídeo, extrai áudio, transcreve e descreve"""
        
        # Verificar se o serviço do Drive foi configurado corretamente
        if not self.drive_service:
            print("ERRO: Não foi possível configurar o Google Drive")
            return None
        
        # Criar diretório de saída se não existir
        os.makedirs(output_dir, exist_ok=True)
        
        # Caminhos dos arquivos
        video_path = os.path.join(output_dir, "video.mp4")
        audio_path = os.path.join(output_dir, "audio.mp3")
        
        print("=== INICIANDO ANÁLISE DE VÍDEO ===")
        
        # 1. Baixar vídeo do Google Drive
        print("\n1. Baixando vídeo do Google Drive...")
        if not self.download_video_from_drive(drive_file_id, video_path):
            return None
        
        # 2. Extrair áudio do vídeo
        print("\n2. Extraindo áudio do vídeo...")
        if not self.extract_audio_from_video(video_path, audio_path):
            return None
        
        # 3. Transcrever áudio
        print("\n3. Transcrevendo áudio...")
        transcript = self.transcribe_audio(audio_path)
        if not transcript:
            return None
        
        # 4. Gerar descrição do conteúdo
        print("\n4. Gerando descrição do conteúdo...")
        description = self.describe_content(transcript)
        if not description:
            return None
        
        # 5. Salvar resultados
        results = {
            "transcript": transcript,
            "description": description
        }
        
        results_path = os.path.join(output_dir, "results.json")
        with open(results_path, 'w', encoding='utf-8') as f:
            json.dump(results, f, ensure_ascii=False, indent=2)
        
        print(f"\n=== ANÁLISE CONCLUÍDA ===")
        print(f"Resultados salvos em: {results_path}")
        print(f"Transcrição: {len(transcript)} caracteres")
        
        return results

def main():
    """Função principal para demonstrar o uso"""
    
    # Verificar se as variáveis de ambiente estão configuradas
    if not os.getenv('OPENAI_API_KEY'):
        print("ERRO: OPENAI_API_KEY não encontrada no arquivo .env")
        print("Por favor, crie um arquivo .env com sua chave da OpenAI")
        return
    
    # Verificar se existe arquivo de credenciais
    credentials_files = ['google_credentials.json', 'credentials.json']
    credentials_file = None
    
    for file in credentials_files:
        if os.path.exists(file):
            credentials_file = file
            break
    
    if not credentials_file:
        print("ERRO: Arquivo de credenciais não encontrado!")
        print("Por favor, certifique-se de que um dos seguintes arquivos existe:")
        for file in credentials_files:
            print(f"  - {file}")
        return
    
    print(f"✅ Usando arquivo de credenciais: {credentials_file}")
    
    # Exemplo de uso
    analyzer = VideoAnalyzer()
    
    if not analyzer.drive_service:
        print("❌ Falha na configuração do Google Drive")
        return
    
    # Substitua pelo ID do arquivo do Google Drive
    drive_file_id = "SEU_FILE_ID_AQUI"
    
    if drive_file_id == "SEU_FILE_ID_AQUI":
        print("Por favor, substitua 'SEU_FILE_ID_AQUI' pelo ID real do arquivo do Google Drive")
        print("Para obter o ID:")
        print("1. Abra o arquivo no Google Drive")
        print("2. A URL será: https://drive.google.com/file/d/ID_DO_ARQUIVO/view")
        print("3. Copie o ID_DO_ARQUIVO")
        return
    
    # Executar análise
    results = analyzer.analyze_video(drive_file_id)
    
    if results:
        print("\n=== RESULTADOS ===")
        print("\nTRANSCRIÇÃO:")
        print(results['transcript'][:500] + "..." if len(results['transcript']) > 500 else results['transcript'])
        
        print("\nDESCRIÇÃO:")
        print(results['description'])

if __name__ == "__main__":
    main() 