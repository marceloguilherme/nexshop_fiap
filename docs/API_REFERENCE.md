# 🔌 API Reference - NexShop Anti-Fraud

Esta referência consolida os principais endpoints expostos pelo backend em `http://localhost:3000`.

- Versão da API: v1
- Base URL: `http://localhost:3000/api/v1`

---

## Sumário

- Autenticação e Segurança
- Análise de Risco (geral)
- Fingerprints de Dispositivo
- Análise de IP e Blacklist
- Códigos de Erro e Convenções

---

## Autenticação e Segurança

Por padrão a API demo não requer autenticação. Em produção, recomenda-se habilitar JWT.

Cabeçalhos comuns:

```http
Content-Type: application/json
Authorization: Bearer <token>  # opcional
```

---

## Análise de Risco (Geral)

### POST /analyze

Executa a análise combinada (transação, device e comportamento) retornando score e decisão.

```http
POST /api/v1/analyze
```

Body
```json
{
  "transactionData": { "amount": 199.99, "currency": "BRL" },
  "deviceData": { "visitorId": "abc123", "userAgent": "Mozilla/5.0" },
  "behaviorData": { "mouseMovements": 245, "fieldFocusTimeMs": 3342 }
}
```

Resposta
```json
{
  "success": true,
  "data": {
    "score": 57,
    "decision": "REVIEW",
    "reasons": ["new_device", "ip_proxy_suspect"]
  }
}
```

---

## Fingerprints de Dispositivo

### POST /fingerprints
Cria/atualiza dados de fingerprint.

```http
POST /api/v1/fingerprints
```

Body
```json
{
  "visitorId": "abc123def456",
  "sessionId": "sess_001",
  "deviceData": { "userAgent": "Mozilla/5.0", "language": "pt-BR" },
  "components": { "canvas": "...", "webgl": { "vendor": "Google Inc." } }
}
```

### GET /fingerprints/:visitorId
Busca fingerprint por `visitorId`.

### GET /fingerprints
Lista fingerprints com paginação e filtros.

Parâmetros
- `page`, `limit`, `threatLevel`

### GET /fingerprints/stats/overview
Estatísticas agregadas.

### POST /fingerprints/analyze
Analisa risco de um fingerprint em tempo real.

Body
```json
{ "visitorId": "abc123", "components": { ... }, "contextData": { "ipAddress": "1.2.3.4" } }
```

---

## Análise de IP e Blacklist

### GET /ip-analysis/:ip
Retorna análise de IP (geolocalização, ameaças, score e nível).

### GET /ip-analysis
Lista IPs analisados com filtros.

### GET /ip-analysis/stats/overview
Retorna métricas gerais de IPs.

### POST /ip-analysis/:ip/blacklist
Adiciona IP à blacklist manual.

Body
```json
{ "reason": "suspected fraud" }
```

### DELETE /ip-analysis/:ip/blacklist
Remove IP da blacklist (whitelist).

### POST /ip-analysis/:ip/fraud
Registra tentativa de fraude associada ao IP.

Body
```json
{ "reason": "credit_card_fraud", "details": "3 failed attempts" }
```

### POST /ip-analysis/batch
Análise em lote de vários IPs.

Body
```json
{ "ips": ["1.1.1.1", "8.8.8.8"] }
```

---

## Códigos de Erro e Convenções

- `200 OK`: Requisição bem-sucedida (com `success: true`)
- `400 Bad Request`: Payload inválido
- `401 Unauthorized`: Token ausente/inválido
- `404 Not Found`: Recurso não localizado
- `429 Too Many Requests`: Rate limiting
- `500 Internal Server Error`: Erro inesperado

Formato de erro
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Campo 'visitorId' é obrigatório",
    "details": { "field": "visitorId" }
  }
}
```

---

## Notas

- Em ambiente demo, parte dos dados é simulada para facilitar testes.
- Em produção, recomenda-se banco relacional (PostgreSQL) e cache (Redis).
