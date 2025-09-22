const { Model, DataTypes } = require('sequelize');

class Device extends Model {
  static init(sequelize) {
    super.init(
      {
        visitorId: DataTypes.STRING,
      },
      {
        sequelize,
      }
    );
  }
}

module.exports = Device;