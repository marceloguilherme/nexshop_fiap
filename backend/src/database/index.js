const Sequelize = require('sequelize');
const dbConfig = require('../config/database');

const Device = require('../app/models/Device');
const User = require('../app/models/User');
const Analysis = require('../app/models/Analysis');

const connection = new Sequelize(dbConfig);

Device.init(connection);
User.init(connection);
Analysis.init(connection);

Analysis.associate(connection.models);

module.exports = connection;