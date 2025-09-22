# 🏛️ Arquitetura - NexShop Anti-Fraud

## Visão Geral

Arquitetura modular com backend Node.js/Express e frontend leve (HTML/CSS/JS) que integra SDK de coleta, dashboards administrativos e serviços de análise (fingerprint e IP) para calcular risco e tomar ações.

## Diagrama de Alto Nível

```mermaid
graph TD
  A[Frontend SDK] -->|Coleta dados| B[API Backend]
  A -->|Admin & Dashboards| A2[UI Admin]
  B --> C[Serviço Fingerprint]
  B --> D[Serviço IP Analysis]
  C --> E[Storage/Cache]
  D --> E
  B --> F[Engine de Risco]
  F --> G[Decisão: ALLOW/REVIEW/BLOCK]
```

## Componentes

- Backend (`backend/`)
  - `src/server.js`: bootstrap da aplicação Express
  - `src/api/v1/`: rotas, controllers e services
  - Serviços: `fingerprint.service.js`, `ipAnalysis.service.js`
  - Modelos: `Fingerprint.js`, `IPAnalysis.js`

- Frontend (`frontend/`)
  - `sdk/nexshop-antifraud-sdk.js`: coleta e envio
  - `index.html`: checkout demo
  - `admin.html`, `fingerprint-admin.html`, `ip-analysis-dashboard.html`

## Fluxos Principais

### Checkout e Análise

```mermaid
sequenceDiagram
  participant U as Usuário
  participant SDK as Frontend SDK
  participant API as API Backend
  participant RISK as Engine de Risco

  U->>SDK: Preenche formulário
  SDK->>SDK: Coleta comportamento + fingerprint + IP
  SDK->>API: POST /analyze (dados)
  API->>RISK: Avalia sinais (device, IP, comportamento)
  RISK-->>API: Score + decisão + motivos
  API-->>SDK: Resposta (ALLOW/REVIEW/BLOCK)
  SDK-->>U: Exibe resultado
```

### Coleta de Fingerprint

```mermaid
sequenceDiagram
  participant SDK
  participant FP as FingerprintJS
  participant API

  SDK->>FP: load + get()
  FP-->>SDK: visitorId + components
  SDK->>API: POST /fingerprints
  API-->>SDK: status + recomendações
```

### Análise de IP

```mermaid
sequenceDiagram
  participant API
  participant IPAPI as IP-API
  participant Cache

  API->>Cache: consulta IP
  alt cache hit
    Cache-->>API: retorna análise
  else miss
    API->>IPAPI: consulta geolocalização/reputação
    IPAPI-->>API: dados
    API->>Cache: armazena 24h
    API-->>API: consolida análise
  end
```

## Decisão de Risco

- Score 0-100
- Níveis: LOW (ALLOW), MEDIUM (REVIEW), HIGH (BLOCK)
- Fatores: fingerprint, IP, comportamento, histórico

## Padrões e Boas Práticas

- Camadas: Controller -> Service -> Model
- Observabilidade: logs estruturados e métricas
- Segurança: validação de entrada, CORS, JWT (se aplicável)
- Escalabilidade: cache, stateless, horizontal scaling

## Evolução

- DB relacional (PostgreSQL)
- Redis para cache e rate limiting
- ML para detecção de anomalias
- Mensageria para eventos (ex.: Kafka)
