'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('analyses', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      device_id: {
        type: Sequelize.INTEGER,
        references: { model: 'devices', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      score: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      decision: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      reasons: {
        type: Sequelize.JSONB,
        allowNull: false,
      },
      ip_address: {
        type: Sequelize.STRING,
      },
      full_payload: {
        type: Sequelize.JSONB,
      },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('analyses');
  },
};