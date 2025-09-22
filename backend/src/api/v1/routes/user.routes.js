const express = require('express');
const router = express.Router();
const UserController = require('../controllers/user.controller');

// Rota para criar um novo usuário
router.post('/', UserController.store);

module.exports = router;