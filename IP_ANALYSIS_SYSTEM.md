# 🌐 Sistema de Análise de IP - NexShop Anti-Fraud

<div align="center">

![IP Analysis](https://img.shields.io/badge/IP%20Analysis-Advanced-blue?style=for-the-badge&logo=globe&logoColor=white)

**Sistema inteligente de geolocalização e detecção de ameaças por IP**

[![Geolocation](https://img.shields.io/badge/Geolocation-99%25%20Accurate-green?style=flat-square)](https://ip-api.com/)
[![Threat Detection](https://img.shields.io/badge/Threat%20Detection-Real--time-red?style=flat-square)](https://github.com/seu-usuario/nexshop-antifraud)
[![Coverage](https://img.shields.io/badge/Coverage-Global-blue?style=flat-square)](https://ip-api.com/)

</div>

## 🎯 Visão Geral

O **Sistema de Análise de IP** fornece inteligência geográfica e de segurança em tempo real, detectando conexões suspeitas, proxies, VPNs e ameaças conhecidas. Integrado ao sistema anti-fraude, oferece uma camada adicional de proteção baseada na origem das conexões.

## 📋 Índice

- [Visão Geral](#-visão-geral)
- [Funcionalidades](#funcionalidades-principais)
- [Arquitetura](#arquitetura-do-sistema)
- [API Endpoints](#-api-endpoints)
- [Instalação e Uso](#-instalação-e-uso-rápidos)
- [Exemplos](#exemplos-de-uso)
- [Monitoramento](#monitoramento-e-alertas)
- [Performance](#considerações-de-performance)
- [Segurança](#segurança-e-privacidade)
- [Próximos Passos](#próximos-passos)

## Funcionalidades Principais

### 🔍 **Análise de IP Avançada**
- **Geolocalização**: País, região, cidade, coordenadas
- **Detecção de Proxy/VPN**: Identificação de conexões anônimas
- **Detecção de Tor**: Identificação de rede Tor
- **Análise de Datacenter**: Detecção de IPs de hospedagem
- **Detecção Mobile**: Identificação de conexões móveis
- **Análise de ISP**: Verificação de provedores de internet

### 🛡️ **Sistema de Blacklisting**
- **Blacklist Automática**: IPs com histórico de fraude
- **Blacklist Manual**: Controle administrativo
- **Whitelist**: Remoção de IPs da blacklist
- **Razões de Blacklist**: Rastreamento de motivos

### 📊 **Scoring de Risco**
- **Score 0-100**: Pontuação baseada em múltiplos fatores
- **Níveis de Ameaça**: LOW, MEDIUM, HIGH, CRITICAL
- **Fatores de Risco**:
  - País de origem
  - Tipo de conexão (proxy, VPN, Tor)
  - Histórico de fraude
  - Reputação do IP
  - Características da ISP

### 🌍 **Integração com APIs Externas**
- **IP-API**: Geolocalização e detecção de proxy
- **IPGeolocation**: Análise alternativa
- **AbuseIPDB**: Detecção de abuso (configurável)
- **VirusTotal**: Análise de malware (configurável)

## Arquitetura do Sistema

### Backend

#### 1. **Modelo de Dados** (`IPAnalysis.js`)
```javascript
{
  ipAddress: "8.8.8.8",
  country: "United States",
  countryCode: "US",
  region: "California",
  city: "Mountain View",
  latitude: 37.386,
  longitude: -122.0838,
  timezone: "America/Los_Angeles",
  isp: "Google LLC",
  organization: "Google LLC",
  asn: "AS15169",
  isProxy: false,
  isVpn: false,
  isTor: false,
  isHosting: false,
  isDatacenter: false,
  isMobile: false,
  threatLevel: "LOW",
  riskScore: 15,
  isBlacklisted: false,
  fraudAttempts: 0,
  visitCount: 1
}
```

#### 2. **Serviço de Análise** (`ipAnalysis.service.js`)
- Análise de IP usando múltiplas APIs
- Cache inteligente (24 horas)
- Fallback para análise básica
- Detecção de IPs privados
- Combinação de resultados de APIs

#### 3. **Controller** (`ipAnalysis.controller.js`)
- Endpoints REST para análise
- Gerenciamento de blacklist
- Estatísticas e relatórios
- Análise em lote

#### 4. **Rotas da API** (`ipAnalysis.routes.js`)
- `GET /api/v1/ip-analysis/:ip` - Analisar IP
- `GET /api/v1/ip-analysis` - Listar IPs
- `GET /api/v1/ip-analysis/stats/overview` - Estatísticas
- `POST /api/v1/ip-analysis/:ip/blacklist` - Blacklist IP
- `DELETE /api/v1/ip-analysis/:ip/blacklist` - Remover da blacklist
- `POST /api/v1/ip-analysis/:ip/fraud` - Registrar fraude
- `POST /api/v1/ip-analysis/batch` - Análise em lote

## 🔌 API Endpoints

### Analisar IP

```http
GET /api/v1/ip-analysis/:ip
```

Resposta
```json
{
  "success": true,
  "data": {
    "analysis": {
      "ipAddress": "8.8.8.8",
      "country": "United States",
      "isProxy": false,
      "isVpn": false,
      "isTor": false,
      "isHosting": false,
      "riskScore": 15,
      "threatLevel": "LOW"
    }
  }
}
```

### Blacklist/Whitelist

```http
POST   /api/v1/ip-analysis/:ip/blacklist
DELETE /api/v1/ip-analysis/:ip/blacklist
```

### Estatísticas

```http
GET /api/v1/ip-analysis/stats/overview
```

Resposta
```json
{
  "success": true,
  "data": {
    "totalIps": 4200,
    "blacklisted": 120,
    "suspect": 340,
    "averageRiskScore": 28.7,
    "topCountries": ["US", "BR", "DE"],
    "threatDistribution": {"LOW": 80, "MEDIUM": 16, "HIGH": 4}
  }
}
```

### Análise em Lote

```http
POST /api/v1/ip-analysis/batch
Content-Type: application/json

{
  "ips": ["1.1.1.1", "8.8.8.8", "200.147.67.142"],
  "options": { "cache": true }
}
```
### Frontend

#### 1. **Dashboard de IPs** (`frontend/ip-analysis-dashboard.html`)

Interface administrativa para monitorar a saúde da rede e as ameaças por IP em tempo real.

- Acesse: `http://localhost:8080/ip-analysis-dashboard.html`
- Requisitos: backend ativo em `http://localhost:3000`

Recursos principais:

| Recurso | Descrição | Benefício |
|---------|-----------|----------|
| Lista de IPs | Visualização paginada com resumo de risco | Priorização rápida |
| Filtros avançados | Filtrar por país, nível de risco, ISP | Foco em casos críticos |
| Ações rápidas | Blacklist/Whitelist direto na tabela | Resposta imediata |
| Estatísticas | KPIs em tempo real e gráficos | Visão situacional |
| Exportação | CSV/JSON dos resultados | Auditoria e relatórios |

Boas práticas:

- Atualize periodicamente as listas de IPs para não depender apenas do cache
- Utilize a função de blacklist apenas após confirmação para evitar falsos positivos
- Acompanhe os KPIs de risco e falsos positivos para calibrar o scoring

## Integração com Sistema de Risco

### Fatores de Risco por IP

| Fator | Score | Descrição |
|-------|-------|-----------|
| IP Blacklisted | +80 | IP na blacklist de segurança |
| Tor Network | +70 | Conexão através da rede Tor |
| VPN Detected | +45 | Conexão através de VPN |
| Proxy Detected | +50 | Conexão através de proxy |
| Datacenter | +35 | IP de datacenter/hospedagem |
| High Risk Country | +30 | País de alto risco |
| Fraud History | +25 | Histórico de tentativas de fraude |
| Mobile Connection | -10 | Conexão móvel (reduz risco) |

### Níveis de Ameaça

- **CRITICAL**: Score > 90 ou múltiplas características suspeitas
- **HIGH**: Score 70-90 ou características de alto risco
- **MEDIUM**: Score 40-70 ou características moderadas
- **LOW**: Score < 40 ou características normais

## Países de Alto Risco

```javascript
const highRiskCountries = [
  'RU', // Rússia
  'CN', // China
  'IR', // Irã
  'KP', // Coreia do Norte
  'SY', // Síria
  'AF', // Afeganistão
  'IQ', // Iraque
  'LY', // Líbia
  'SO', // Somália
  'YE'  // Iêmen
];
```

## Mecanismos de Detecção de Fraude

### 1. **Análise de Padrões**
- Múltiplas tentativas de fraude do mesmo IP
- Velocidade de tentativas suspeitas
- Padrões de comportamento anômalos

### 2. **Detecção de Anonimato**
- Proxies e VPNs
- Rede Tor
- IPs de datacenter

### 3. **Análise Geográfica**
- Países de alto risco
- Distância geográfica suspeita
- Múltiplas localizações em pouco tempo

### 4. **Blacklisting Inteligente**
- Blacklist automática após 3 tentativas de fraude
- Blacklist manual para IPs conhecidos
- Sistema de whitelist para falsos positivos

## 🚀 Instalação e Uso Rápidos

### Pré-requisitos

- Node.js 18.x+
- Docker Desktop (opcional, para banco/serviços auxiliares)
- Navegador moderno

### 1. **Instalação**
```bash
cd backend
npm install
```

### 2. **Configuração de APIs** (Opcional)
```javascript
// Em ipAnalysis.service.js
const API_KEYS = {
  abuseIPDB: 'YOUR_API_KEY',
  virusTotal: 'YOUR_API_KEY'
};
```

### 3. **Executar Sistema**
```bash
npm start
```

### 4. **Acessar Dashboard**
- **Dashboard IPs**: http://localhost:8080/ip-analysis-dashboard.html
- **API**: http://localhost:3000/api/v1/ip-analysis

## Exemplos de Uso

### Análise de IP Individual
```javascript
const response = await fetch('http://localhost:3000/api/v1/ip-analysis/8.8.8.8');
const data = await response.json();
console.log(data.data.analysis);
```

### Adicionar à Blacklist
```javascript
const response = await fetch('http://localhost:3000/api/v1/ip-analysis/1.2.3.4/blacklist', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ reason: 'Suspected fraud' })
});
```

### Registrar Tentativa de Fraude
```javascript
const response = await fetch('http://localhost:3000/api/v1/ip-analysis/1.2.3.4/fraud', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ 
    reason: 'Credit card fraud',
    details: 'Multiple failed attempts'
  })
});
```

## Monitoramento e Alertas

### Estatísticas Disponíveis
- Total de IPs analisados
- IPs na blacklist
- IPs suspeitos
- Score médio de risco
- Países mais comuns
- ISPs mais comuns

### Logs de Segurança
- Todas as tentativas de fraude são logadas
- Análises de IP são registradas
- Ações de blacklist são auditadas

## Considerações de Performance

### Cache
- Análises de IP são cacheadas por 24 horas
- Reduz chamadas desnecessárias para APIs externas
- Melhora performance do sistema

### Rate Limiting
- APIs externas têm limites de requisições
- Sistema implementa fallback para análise básica
- Cache reduz dependência de APIs externas

### Escalabilidade
- Banco de dados em memória para demonstração
- Em produção, usar PostgreSQL/MySQL
- Implementar índices para performance

## Segurança e Privacidade

### Dados Coletados
- Apenas dados públicos de IP
- Não há coleta de dados pessoais
- Conformidade com LGPD/GDPR

### Proteção de Dados
- IPs são hasheados para proteção
- Logs são anonimizados quando possível
- Dados sensíveis são criptografados

## Próximos Passos

### 1. **Machine Learning**
- Treinar modelos com dados históricos
- Detecção de padrões anômalos
- Scoring preditivo

### 2. **Integração Avançada**
- APIs de reputação premium
- Feed de ameaças em tempo real
- Integração com SIEM

### 3. **Dashboard Avançado**
- Mapas interativos
- Gráficos de tendências
- Alertas em tempo real

### 4. **Automação**
- Respostas automáticas a ameaças
- Integração com sistemas de bloqueio
- Notificações automáticas

## Suporte e Manutenção

### Logs Importantes
- Análises de IP: `console.log`
- Tentativas de fraude: `console.warn`
- Erros de API: `console.error`

### Monitoramento
- Verificar logs regularmente
- Monitorar performance das APIs
- Acompanhar estatísticas de risco

### Backup
- Backup regular do banco de dados
- Exportação de blacklists
- Backup de configurações

## Conclusão

O sistema de análise de IP fornece uma camada robusta de proteção contra fraudes, combinando geolocalização, detecção de anonimato e análise de reputação. Integrado ao sistema de fingerprinting e análise comportamental, oferece uma solução completa de anti-fraude para e-commerce.

Para dúvidas ou suporte, consulte os logs do sistema ou a documentação da API.


