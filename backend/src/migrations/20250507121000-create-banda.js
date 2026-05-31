'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('fm_bandas', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER.UNSIGNED
      },
      nomeBanda: {
        type: Sequelize.STRING(200),
        allowNull: false
      },
      integrantes: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      genero: {
        type: Sequelize.STRING(50),
        allowNull: false
      },
      nomeMusica: {
        type: Sequelize.STRING(200),
        allowNull: false
      },
      arquivoAudio: {
        type: Sequelize.STRING(500),
        allowNull: false
      },
      status: {
        type: Sequelize.ENUM('PENDENTE', 'AVALIADA', 'APROVADA', 'REJEITADA'),
        allowNull: false,
        defaultValue: 'PENDENTE'
      },
      eventoId: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
          model: 'fm_eventos',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      usuarioId: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
          model: 'fm_usuarios',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('fm_bandas');
  }
};

