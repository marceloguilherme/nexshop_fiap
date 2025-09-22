const User = require('../../../app/models/User');

class UserController {
  async store(req, res) {
    const { email } = req.body;

    if (await User.findOne({ where: { email } })) {
      return res.status(400).json({ error: 'Usuário já existe.' });
    }

    const user = await User.create(req.body);

    return res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  }
}

module.exports = new UserController();