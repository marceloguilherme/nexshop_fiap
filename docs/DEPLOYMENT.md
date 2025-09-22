# 🚀 Deploy em Produção - NexShop Anti-Fraud

## Estratégia Recomendada

- Contêineres separados para backend e servidor estático do frontend
- Variáveis via `.env` injetadas no runtime
- HTTPS obrigatório (TLS) com proxy reverso (Nginx/Caddy)
- Log e métricas centralizados

## Checklist de Produção

- Node.js LTS instalado no container
- `NODE_ENV=production`
- Secrets seguros: `APP_SECRET`, `FINGERPRINT_SALT`
- CORS restrito aos domínios do e-commerce
- Rate limiting habilitado
- Logs estruturados (JSON) e retenção

## Docker (exemplo simplificado)

```Dockerfile
# backend/Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci --only=production
COPY backend/. .
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "src/server.js"]
```

```bash
# build & run
docker build -t nexshop-backend -f backend/Dockerfile .
docker run -d --name nexshop-backend -p 3000:3000 --env-file backend/.env nexshop-backend
```

## Nginx (proxy + estáticos)

```nginx
server {
  listen 80;
  server_name exemplo.com;
  return 301 https://$host$request_uri;
}

server {
  listen 443 ssl;
  server_name exemplo.com;

  ssl_certificate     /etc/letsencrypt/live/exemplo.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/exemplo.com/privkey.pem;

  # Frontend estático
  location / {
    root /var/www/frontend;
    try_files $uri /index.html;
  }

  # API Backend
  location /api/ {
    proxy_pass http://backend:3000/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  }
}
```

## Observabilidade

- Logs: envie para Loki/ELK
- Métricas: Prometheus + Grafana
- Alertas: Latência, taxa de erro, picos de risco

## Segurança

- TLS forte, cabeçalhos de segurança (CSP, HSTS)
- WAF opcional (Cloudflare/AWS WAF)
- Backup e disaster recovery

## Pós-Deploy

- Testes de carga e latência
- Exercitar fluxos de fraude simulada
- Revisar dashboards e alertas
