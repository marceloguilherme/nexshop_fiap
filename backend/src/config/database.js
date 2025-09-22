require('dotenv').config();

module.exports = {
  dialect: 'postgres',
  host: process.env.DB_HOST,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  define: {
    timestamps: true, // Cria colunas createdAt e updatedAt
    underscored: true, // Usa snake_case para nomes de colunas (ex: created_at)
    underscoredAll: true,
  },
};