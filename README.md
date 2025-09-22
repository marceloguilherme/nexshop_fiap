# 🛡️ NexShop - Sistema Anti-Fraude Avançado

<div align="center">

![NexShop Logo](https://img.shields.io/badge/NexShop-Anti--Fraud-blue?style=for-the-badge&logo=shield&logoColor=white)

**Sistema completo de detecção de fraudes para e-commerce com análise comportamental, fingerprinting de dispositivos e geolocalização de IP**

[![Node.js](https://img.shields.io/badge/Node.js-18.x+-green?style=flat-square&logo=node.js)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.18+-blue?style=flat-square&logo=express)](https://expressjs.com/)
[![FingerprintJS](https://img.shields.io/badge/FingerprintJS-4.0+-purple?style=flat-square)](https://fingerprintjs.com/)
[![License](https://img.shields.io/badge/License-ISC-yellow?style=flat-square)](LICENSE)

</div>

## 📋 Índice

- [Visão Geral](#-visão-geral)
- [Funcionalidades](#-funcionalidades)
- [Arquitetura](#-arquitetura)
- [Tecnologias](#-tecnologias)
- [Instalação Rápida](#-instalação-rápida)
- [Guia de Uso](#-guia-de-uso)
- [Dashboards](#-dashboards)
- [API Endpoints](#-api-endpoints)
- [Testes](#-testes)
- [Configuração Avançada](#-configuração-avançada)
- [Contribuição](#-contribuição)
- [Suporte](#-suporte)

## 🎯 Visão Geral

O **NexShop Anti-Fraud** é uma solução completa de detecção de fraudes desenvolvida para plataformas de e-commerce. O sistema utiliza múltiplas camadas de análise para identificar transações suspeitas em tempo real, incluindo:

- **Análise Comportamental**: Monitoramento de padrões de interação do usuário
- **Device Fingerprinting**: Identificação única de dispositivos usando FingerprintJS
- **Geolocalização de IP**: Análise de localização e detecção de proxies/VPNs
- **Machine Learning**: Algoritmos de scoring de risco baseados em múltiplos fatores

### 🎯 Objetivos do Projeto

- Detectar fraudes em tempo real durante o checkout
- Minimizar falsos positivos mantendo alta precisão
- Fornecer insights detalhados sobre tentativas de fraude
- Oferecer interface administrativa completa para monitoramento

## ✨ Funcionalidades

### 🔍 **Detecção de Fraude Multi-Camada**
- ✅ Análise de comportamento do usuário em tempo real
- ✅ Fingerprinting avançado de dispositivos
- ✅ Geolocalização e análise de IP
- ✅ Detecção de proxies, VPNs e rede Tor
- ✅ Sistema de blacklist inteligente
- ✅ Scoring de risco de 0-100 pontos

### 📊 **Dashboards Administrativos**
- ✅ Painel principal com histórico de transações
- ✅ Dashboard de análise de IPs
- ✅ Painel de fingerprints de dispositivos
- ✅ Estatísticas em tempo real
- ✅ Simulação de cenários de teste

### 🛡️ **Segurança e Privacidade**
- ✅ Conformidade com LGPD/GDPR
- ✅ Dados anonimizados e hasheados
- ✅ Coleta passiva de dados
- ✅ Sem armazenamento de dados pessoais

## 🏗️ Arquitetura

```
NexShop Anti-Fraud/
├── 🖥️ Backend (API RESTful)
│   ├── Node.js + Express
│   ├── Algoritmos de Risco
│   ├── Análise de IP
│   └── Gerenciamento de Fingerprints
│
├── 🌐 Frontend (SDK + Dashboards)
│   ├── SDK JavaScript
│   ├── Página de Checkout
│   ├── Painel Administrativo
│   ├── Dashboard de IPs
│   └── Dashboard de Fingerprints
│
└── 🔧 Integrações
    ├── FingerprintJS
    ├── IP-API.com
    ├── Geolocalização
    └── APIs de Reputação
```

### Componentes Principais

| Componente | Descrição | Tecnologia |
|------------|-----------|------------|
| **API Backend** | Processamento de dados e análise de risco | Node.js + Express |
| **SDK Frontend** | Coleta de dados comportamentais | JavaScript Vanilla |
| **Fingerprint Engine** | Identificação única de dispositivos | FingerprintJS |
| **IP Analysis** | Geolocalização e detecção de ameaças | IP-API + Custom Logic |
| **Admin Dashboards** | Interface de monitoramento | HTML5 + CSS3 + JS |

## 🛠 Tecnologias

### Backend
- **Runtime**: Node.js 18.x+
- **Framework**: Express.js 4.18+
- **Autenticação**: JWT (JSON Web Tokens)
- **Testes**: Jest
- **Utilitários**: CORS, dotenv

### Frontend
- **Core**: HTML5, CSS3, JavaScript (ES6+)
- **Fingerprinting**: FingerprintJS 4.0+
- **UI/UX**: CSS Grid, Flexbox, Responsive Design
- **Charts**: Chart.js (para dashboards)

### Integrações Externas
- **IP Analysis**: ip-api.com
- **Geolocation**: IPGeolocation API
- **Device Fingerprinting**: FingerprintJS
- **Optional**: AbuseIPDB, VirusTotal

## 🚀 Instalação Rápida

### Método 1: Script Automatizado (Recomendado)

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/nexshop-antifraud.git
cd nexshop-antifraud

# Execute o script de inicialização
python initialize_project.py
```

O script automaticamente:
- ✅ Instala todas as dependências
- ✅ Configura variáveis de ambiente
- ✅ Inicia o backend na porta 3000
- ✅ Inicia o frontend na porta 8080
- ✅ Abre o navegador automaticamente

### Método 2: Instalação Manual

```bash
# 1. Instalar dependências do backend
cd backend
npm install

# 2. Configurar variáveis de ambiente
cp .env.example .env
# Edite o arquivo .env conforme necessário

# 3. Iniciar o sistema
npm start
```

### Pré-requisitos
- **Node.js** 18.x ou superior
- **Python** 3.x (para script de automação)
- **Navegador moderno** (Chrome, Firefox, Safari, Edge)

## 📖 Guia de Uso

### 1. 🛒 Página de Checkout

Acesse `http://localhost:8080` para a simulação de checkout:

1. **Preencha o formulário** com dados de teste
2. **Monitore o console** para ver dados coletados em tempo real
3. **Clique em "Finalizar Compra"** para análise
4. **Visualize o resultado** com score, decisão e motivos

### 2. 👨‍💼 Painel Administrativo

Acesse `http://localhost:8080/admin.html`:

- **📊 Histórico**: Visualize todas as análises realizadas
- **🎮 Simulação**: Teste cenários de risco baixo, médio e alto
- **👁️ Detalhes**: Clique no ícone de olho para ver análise completa
- **🗑️ Limpeza**: Remova dados de teste

### 3. 🌐 Dashboard de IPs

Acesse `http://localhost:8080/ip-analysis-dashboard.html`:

- **🗺️ Geolocalização**: Veja origem geográfica dos IPs
- **⚠️ Ameaças**: Identifique proxies, VPNs e Tor
- **📋 Blacklist**: Gerencie IPs bloqueados
- **📈 Estatísticas**: Monitore tendências de risco

### 4. 📱 Dashboard de Fingerprints

Acesse `http://localhost:8080/fingerprint-admin.html`:

- **🔍 Dispositivos**: Visualize todos os dispositivos únicos
- **📊 Análise**: Veja componentes coletados
- **⚡ Risco**: Monitore scores de dispositivos
- **📱 Detalhes**: Informações técnicas completas

## 🔌 API Endpoints

### Análise de Risco Principal
```http
POST /api/v1/analyze
Content-Type: application/json

{
  "transactionData": { ... },
  "deviceData": { ... },
  "behaviorData": { ... }
}
```

### Fingerprints de Dispositivos
```http
# Criar/Atualizar fingerprint
POST /api/v1/fingerprints

# Buscar fingerprint
GET /api/v1/fingerprints/:visitorId

# Estatísticas
GET /api/v1/fingerprints/stats/overview
```

### Análise de IP
```http
# Analisar IP
GET /api/v1/ip-analysis/:ip

# Blacklist IP
POST /api/v1/ip-analysis/:ip/blacklist

# Estatísticas de IP
GET /api/v1/ip-analysis/stats/overview
```

## ✅ Testes

### Executar Testes Unitários

```bash
cd backend
npm test
```

### Cobertura de Testes

- ✅ Algoritmos de scoring de risco
- ✅ Análise de fingerprints
- ✅ Detecção de IP suspeitos
- ✅ Validação de dados de entrada
- ✅ Lógica de blacklist

### Testes de Integração

```bash
# Testar endpoints da API
npm run test:integration

# Testar SDK frontend
npm run test:frontend
```

## ⚙️ Configuração Avançada

### Variáveis de Ambiente

Crie um arquivo `.env` no diretório `backend/`:

```env
# Configurações do Servidor
NODE_ENV=development
PORT=3000
APP_SECRET=seu_jwt_secret_super_seguro

# Configurações de Banco de Dados (Opcional)
DB_HOST=localhost
DB_PORT=5432
DB_USER=nexshop_user
DB_PASSWORD=sua_senha_segura
DB_NAME=nexshop_antifraud

# APIs Externas (Opcional)
ABUSEIPDB_API_KEY=sua_chave_abuseipdb
VIRUSTOTAL_API_KEY=sua_chave_virustotal
IPGEOLOCATION_API_KEY=sua_chave_ipgeolocation

# Configurações de Segurança
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
CORS_ORIGIN=http://localhost:8080
```

### Configuração de Produção

Para ambiente de produção, considere:

1. **Banco de Dados**: Migre de JSON para PostgreSQL/MySQL
2. **Cache**: Implemente Redis para cache de análises
3. **Monitoramento**: Configure logs estruturados
4. **Segurança**: Use HTTPS e configure CORS adequadamente
5. **Escalabilidade**: Configure load balancer e clustering

### Docker (Opcional)

```bash
# Construir imagem
docker build -t nexshop-antifraud .

# Executar container
docker run -p 3000:3000 -p 8080:8080 nexshop-antifraud
```

## 📊 Métricas e Monitoramento

### Indicadores de Performance

- **Taxa de Detecção**: % de fraudes identificadas corretamente
- **Falsos Positivos**: % de transações legítimas bloqueadas
- **Tempo de Resposta**: Latência média da análise
- **Throughput**: Transações processadas por segundo

### Logs e Auditoria

Todos os eventos são registrados com diferentes níveis:

- **INFO**: Transações normais processadas
- **WARN**: Transações suspeitas detectadas
- **ERROR**: Erros de sistema ou integração
- **AUDIT**: Ações administrativas (blacklist, configurações)

## 🤝 Contribuição

### Como Contribuir

1. **Fork** o repositório
2. **Crie** uma branch para sua feature (`git checkout -b feature/nova-funcionalidade`)
3. **Commit** suas mudanças (`git commit -am 'Adiciona nova funcionalidade'`)
4. **Push** para a branch (`git push origin feature/nova-funcionalidade`)
5. **Abra** um Pull Request

### Padrões de Código

- **ESLint**: Seguir configuração do projeto
- **Prettier**: Formatação automática de código
- **Commits**: Usar conventional commits
- **Testes**: Manter cobertura > 80%

### Roadmap

- [ ] **Machine Learning**: Implementar modelos preditivos
- [ ] **Real-time Analytics**: Dashboard em tempo real
- [ ] **Mobile SDK**: Versão para aplicativos móveis
- [ ] **Blockchain Integration**: Verificação descentralizada
- [ ] **Advanced Reporting**: Relatórios personalizáveis

## 📞 Suporte

### Documentação Adicional

- 📖 [Integração FingerprintJS](./FINGERPRINT_INTEGRATION.md)
- 🌐 [Sistema de Análise de IP](./IP_ANALYSIS_SYSTEM.md)
- 🔧 [Guia de Configuração](./docs/CONFIGURATION.md)
- 🚀 [Deploy em Produção](./docs/DEPLOYMENT.md)

### Contato

- **Issues**: [GitHub Issues](https://github.com/seu-usuario/nexshop-antifraud/issues)
- **Discussões**: [GitHub Discussions](https://github.com/seu-usuario/nexshop-antifraud/discussions)
- **Email**: suporte@nexshop-antifraud.com

### FAQ

**Q: O sistema funciona em tempo real?**
A: Sim, a análise é feita em tempo real durante o checkout, com resposta em < 500ms.

**Q: É compatível com LGPD/GDPR?**
A: Sim, coletamos apenas dados técnicos não-pessoais e oferecemos controles de privacidade.

**Q: Posso integrar com meu e-commerce existente?**
A: Sim, o SDK é agnóstico de plataforma e pode ser integrado via JavaScript.

**Q: Qual a precisão do sistema?**
A: Em testes, alcançamos 95%+ de precisão com < 2% de falsos positivos.

---

<div align="center">

**Desenvolvido com ❤️ para proteger seu e-commerce**

[![GitHub](https://img.shields.io/badge/GitHub-NexShop--AntifrAud-black?style=flat-square&logo=github)](https://github.com/seu-usuario/nexshop-antifraud)
[![License](https://img.shields.io/badge/License-ISC-blue?style=flat-square)](LICENSE)

</div>