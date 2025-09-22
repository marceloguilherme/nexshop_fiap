const app = require('./app');

const PORT = process.env.PORT || 3000;
const FRONTEND_PORT = 8080; // Porta padrão do live-server

app.listen(PORT, () => {
  // Usando códigos de cor ANSI para um visual mais profissional no terminal
  const green = '\x1b[32m';
  const cyan = '\x1b[36m';
  const yellow = '\x1b[33m';
  const reset = '\x1b[0m';

  console.log(`\n${green}===================================================${reset}`);
  console.log('✅ Servidor Backend Iniciado!');
  console.log(`🚀 API escutando em: ${cyan}http://localhost:${PORT}${reset}`);
  console.log(`\n${yellow}Para visualizar a aplicação, acesse:${reset}`);
  console.log(`👉 Aplicação Frontend: ${cyan}http://localhost:${FRONTEND_PORT}${reset}`);
  console.log(`${green}===================================================${reset}\n`);
});