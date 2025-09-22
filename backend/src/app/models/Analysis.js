const { Model, DataTypes } = require('sequelize');

class Analysis extends Model {
  static init(sequelize) {
    super.init(
      {
        score: DataTypes.INTEGER,
        decision: DataTypes.STRING,
        reasons: DataTypes.JSONB,
        ipAddress: DataTypes.STRING,
        fullPayload: DataTypes.JSONB,
      },
      {
        sequelize,
      }
    );
  }

  static associate(models) {
    // Uma análise pertence a um dispositivo
    this.belongsTo(models.Device, { foreignKey: 'deviceId', as: 'device' });
  }
}

module.exports = Analysis;