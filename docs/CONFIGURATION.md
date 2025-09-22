# ⚙️ Guia de Configuração - NexShop Anti-Fraud

## Sumário

- Pré-requisitos
- Variáveis de ambiente
- Configuração do Backend
- Configuração do Frontend
- Integrações externas (opcional)
- Dicas de segurança
- Troubleshooting

---

## Pré-requisitos

- Node.js 18.x ou superior
- Python 3.x (para o script `initialize_project.py`, opcional)
- Navegador moderno (Chrome/Firefox/Edge)
- Docker Desktop (opcional, para serviços auxiliares)

---

## Variáveis de Ambiente

Crie um arquivo `.env` em `backend/` a partir do `.env.example`.

```env
# Servidor
NODE_ENV=development
PORT=3000
APP_SECRET=seu_jwt_secret_super_seguro

# CORS
CORS_ORIGIN=http://localhost:8080

# Banco de Dados (opcional)
DB_HOST=localhost
DB_PORT=5432
DB_USER=nexshop_user
DB_PASSWORD=sua_senha_segura
DB_NAME=nexshop_antifraud

# APIs Externas (opcional)
ABUSEIPDB_API_KEY=
VIRUSTOTAL_API_KEY=
IPGEOLOCATION_API_KEY=
FINGERPRINT_SALT=troque_este_valor
```

Notas:
- Mantenha `APP_SECRET` e `FINGERPRINT_SALT` seguros e únicos por ambiente.

---

## Configuração do Backend

1) Instalar dependências
```bash
cd backend
npm install
```

2) Rodar em desenvolvimento
```bash
npm start
```

- API: http://localhost:3000
- Endpoints principais:
  - `GET /api/v1/ip-analysis/:ip`
  - `POST /api/v1/fingerprints`

Logs úteis: console do Node.js.

---

## Configuração do Frontend

Este projeto usa `live-server` para servir `frontend/` automaticamente via `npm start` do backend.

- Frontend: http://localhost:8080
- Páginas úteis:
  - Checkout: `/index.html`
  - Painel Admin: `/admin.html`
  - Dashboard IPs: `/ip-analysis-dashboard.html`
  - Admin Fingerprints: `/fingerprint-admin.html`

Alternativa: extensão Live Server do VS Code.

---

## Integrações Externas (Opcional)

- IP APIs: ip-api.com (sem chave), IPGeolocation (com chave)
- Segurança: AbuseIPDB, VirusTotal
- Device: FingerprintJS (CDN ou pacote npm)

Configure chaves no `.env` e/ou nos serviços correspondentes em `backend/src/.../services/`.

---

## Dicas de Segurança

- Use HTTPS em produção
- Restrinja CORS para domínios confiáveis
- Habilite rate limiting e logs estruturados
- Rotacione segredos periodicamente

---

## Troubleshooting

- Porta 3000 ocupada: altere `PORT` no `.env`
- CORS bloqueando requisições: ajuste `CORS_ORIGIN`
- Fingerprint não gerado: verifique CDN do FingerprintJS no console do navegador
- IP-API bloqueada: implemente fallback e cache local
