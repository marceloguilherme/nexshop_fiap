import os
import subprocess
import shutil
import sys
import time
import webbrowser

# --- Configuração ---
PROJECT_ROOT = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(PROJECT_ROOT, 'backend')
FRONTEND_DIR = os.path.join(PROJECT_ROOT, 'frontend')

ENV_EXAMPLE_CONTENT = """# Segredo para assinatura do token JWT
APP_SECRET=seu_segredo_jwt_super_secreto
NODE_ENV=development
"""

# --- Funções Auxiliares ---

def print_header(text):
    """Imprime um cabeçalho formatado."""
    print("\n" + "=" * 60)
    print(f" {text}")
    print("=" * 60)

def print_info(text):
    """Imprime uma mensagem informativa."""
    print(f"[INFO] {text}")

def print_success(text):
    """Imprime uma mensagem de sucesso."""
    print(f"✅ {text}")

def print_error(text):
    """Imprime uma mensagem de erro e encerra o script."""
    print(f"❌ ERRO: {text}", file=sys.stderr)
    sys.exit(1)

def check_command_exists(command):
    """Verifica se um comando está disponível no PATH do sistema."""
    return shutil.which(command) is not None

def install_nodejs_windows():
    """Tenta instalar o Node.js no Windows usando Winget."""
    print_info("Tentando instalar o Node.js automaticamente com o Winget...")
    try:
        nodejs_lts_id = "OpenJS.NodeJS.LTS"
        command = ["winget", "install", "--id", nodejs_lts_id, "--silent", "--accept-source-agreements", "--accept-package-agreements"]
        print(f"> Executando: '{' '.join(command)}' (Isso pode levar alguns minutos)...")
        
        # Winget pode exigir privilégios de administrador, o que pode fazer com que uma janela UAC apareça.
        subprocess.run(command, check=True, shell=True, capture_output=True, text=True)
        
        print_success("Node.js parece ter sido instalado com sucesso via Winget.")
        print_info("IMPORTANTE: Por favor, feche este terminal, abra um NOVO e execute o script 'initialize_project.py' novamente para que as mudanças tenham efeito.")
        sys.exit(0)
    except (subprocess.CalledProcessError, FileNotFoundError) as e:
        error_details = e.stderr if hasattr(e, 'stderr') and e.stderr else e
        print_info(f"Falha ao instalar o Node.js com Winget. Detalhes: {error_details}")
        print_info("Vamos continuar com o método de instalação manual.")
        return False

def run_command(command, cwd, error_message):
    """Executa um comando no shell e lida com erros."""
    try:
        print(f"\n> Executando: '{' '.join(command)}' em '{cwd}'...")
        # Usar shell=True para compatibilidade com npx no Windows
        subprocess.run(command, cwd=cwd, check=True, shell=True)
        print_success(f"Comando '{' '.join(command)}' executado com sucesso.")
    except (subprocess.CalledProcessError, FileNotFoundError) as e:
        print_error(f"{error_message}\nDetalhes: {e}")

def start_server_in_new_terminal(command, cwd, title):
    """Inicia um comando de servidor em uma nova janela de terminal (específico para Windows)."""
    print_info(f"Abrindo um novo terminal para '{title}'...")
    # Comando para Windows abrir um novo cmd e executar um comando
    full_command = f'start "{title}" cmd /k "cd /d {cwd} && {" ".join(command)}"'
    subprocess.Popen(full_command, shell=True)

# --- Lógica Principal do Script ---

def main():
    """Função principal para automatizar a inicialização do projeto."""
    print_header("Assistente de Inicialização do Projeto NexShop Antifraude")

    # 1. Verificação de Pré-requisitos
    print_info("Verificando pré-requisitos...")
    if not check_command_exists("node"):
        print_info("Node.js não foi encontrado no seu sistema.")
        
        # Tenta instalação automática no Windows
        if sys.platform == "win32" and check_command_exists("winget"):
            answer = input("[AÇÃO] Deseja tentar instalar o Node.js (LTS) automaticamente com o Winget? (S/n): ").lower().strip()
            if answer in ['s', 'sim', '']:
                install_nodejs_windows()
        
        # Fallback para o método manual
        answer_manual = input("[AÇÃO] O Node.js (versão 18+) é necessário. Deseja abrir a página de download agora? (S/n): ").lower().strip()
        if answer_manual in ['s', 'sim', '']:
            webbrowser.open('https://nodejs.org/en/download/')
            print_info("Por favor, instale o Node.js e execute este script novamente após a instalação.")
        else:
            print_info("Instalação do Node.js pulada. O script não pode continuar.")
        sys.exit(1)

    if not check_command_exists("npm"):
        print_error("NPM não encontrado. A instalação do Node.js pode ter falhado ou não está no PATH. Por favor, reinicie seu terminal e tente novamente.")
    print_success("Node.js e NPM encontrados.")

    # 2. Configuração do Backend
    print_header("Configurando o Backend")

    # Criar db.json se não existir
    db_path = os.path.join(BACKEND_DIR, 'db.json')
    if not os.path.exists(db_path):
        print_info(f"Criando arquivo de banco de dados 'db.json' em '{BACKEND_DIR}'...")
        with open(db_path, 'w', encoding='utf-8') as f:
            f.write('{"analyses": [], "devices": {}}')
        print_success("Arquivo 'db.json' criado.")

    env_example_path = os.path.join(BACKEND_DIR, '.env.example')
    env_path = os.path.join(BACKEND_DIR, '.env')

    if not os.path.exists(env_example_path):
        print_info(f"Criando arquivo de exemplo '.env.example' em '{BACKEND_DIR}'...")
        with open(env_example_path, 'w', encoding='utf-8') as f:
            f.write(ENV_EXAMPLE_CONTENT)

    if not os.path.exists(env_path):
        print_info(f"Arquivo '.env' não encontrado. Copiando de '.env.example'...")
        shutil.copy(env_example_path, env_path)
        print_success("Arquivo '.env' criado.")

    input(
        f"\n[AÇÃO] O arquivo '.env' foi criado/encontrado em '{BACKEND_DIR}'.\n"
        "Ele contém o APP_SECRET. Você pode ajustá-lo se desejar.\n"
        "Pressione Enter para continuar..."
    )

    run_command(["npm", "install"], BACKEND_DIR, "Falha ao instalar dependências do backend.")
    # Instala as ferramentas de desenvolvimento (concurrently e live-server) localmente no backend
    run_command(["npm", "install", "concurrently", "live-server", "--save-dev"], BACKEND_DIR, "Falha ao instalar dependências de desenvolvimento.")

    # 3. Iniciando os Servidores
    print_header("Iniciando os Servidores")

    # Agora, apenas um comando é necessário para iniciar ambos os servidores
    start_server_in_new_terminal(["npm", "start"], BACKEND_DIR, "Servidores NexShop (Backend + Frontend)")

    print_header("Inicialização Concluída!")
    print("Um novo terminal deve ter sido aberto, gerenciando os servidores de Backend e Frontend.")
    print("  - O output de ambos os servidores aparecerá nesse novo terminal.")
    print("  - O backend (API) está rodando em http://localhost:3000")
    print("  - O frontend (Aplicação) está rodando em http://localhost:8080")
    print("\nSeu navegador deve abrir automaticamente. Se não, acesse o link do frontend.")
    print("\nPróximos Passos:")
    print("  - Interaja com a página de checkout para gerar uma análise.")
    print("  - Acesse o 'Painel do Admin' no canto superior direito para visualizar as análises e simular casos.")
    print("\nO projeto está pronto para uso!")

if __name__ == "__main__":
    main()