const express = require('express');
const router = express.Router();
const SessionController = require('../controllers/session.controller');

// Rota para criar uma sessão (login)
router.post('/', SessionController.store);

module.exports = router;