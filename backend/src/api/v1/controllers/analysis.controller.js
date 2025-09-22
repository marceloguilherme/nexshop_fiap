const riskAlgorithmService = require('../services/riskAlgorithm.service');
const fs = require('fs');
const path = require('path');
const DB_PATH = path.join(__dirname, '..', '..', '..', 'db.json');

/**
 * Controlador para analisar os dados de uma transação e calcular o risco.
 */
const analyzeTransaction = async (req, res) => {
  try {
    const collectedData = req.body;
    // Em um ambiente de produção com um proxy reverso (Nginx, etc.),
    // você deve configurar 'app.set("trust proxy", true)' e usar req.ip.
    // Para desenvolvimento local, req.socket.remoteAddress é mais confiável.
    const ipAddress = req.socket.remoteAddress;

    // Validação básica dos dados recebidos
    if (!collectedData || Object.keys(collectedData).length === 0) {
      return res.status(400).json({ error: 'Nenhum dado recebido para análise.' });
    }

    const result = await riskAlgorithmService.calculateRisk(collectedData, ipAddress);

    res.status(200).json(result);
  } catch (error) {
    console.error('Erro ao analisar transação:', error);
    res.status(500).json({ error: 'Erro interno do servidor.' });
  }
};

/**
 * Controlador para listar todas as análises de risco para o painel de admin.
 */
const listAnalyses = async (req, res) => {
  try {
    if (fs.existsSync(DB_PATH)) {
      const fileContent = fs.readFileSync(DB_PATH, 'utf-8');
      const db = fileContent ? JSON.parse(fileContent) : { analyses: [] };
      // Retorna as análises em ordem decrescente (mais recentes primeiro)
      res.status(200).json(db.analyses.slice().reverse());
    } else {
      res.status(200).json([]); // Retorna array vazio se o DB não existe
    }
  } catch (error) {
    console.error('Erro ao listar análises:', error);
    res.status(500).json({ error: 'Erro interno do servidor ao ler o banco de dados.' });
  }
};

const clearAnalyses = async (req, res) => {
  try {
    const initialDbState = { analyses: [], devices: {} };
    fs.writeFileSync(DB_PATH, JSON.stringify(initialDbState, null, 2));
    res.status(200).json({ message: 'Banco de dados de análises foi limpo com sucesso.' });
  } catch (error) {
    console.error('Erro ao limpar o banco de dados:', error);
    res.status(500).json({ error: 'Erro interno do servidor ao limpar o banco de dados.' });
  }
};

module.exports = {
  analyzeTransaction,
  listAnalyses,
  clearAnalyses,
};