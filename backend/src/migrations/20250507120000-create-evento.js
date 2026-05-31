'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('fm_eventos', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER.UNSIGNED
      },
      nome: {
        type: Sequelize.STRING(200),
        allowNull: false
      },
      data: {
        type: Sequelize.DATE,
        allowNull: false
      },
      descricao: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      status: {
        type: Sequelize.ENUM('RASCUNHO', 'INSCRICOES_ABERTAS', 'INSCRICOES_ENCERRADAS', 'EM_ANDAMENTO', 'FINALIZADO'),
        allowNull: false,
        defaultValue: 'RASCUNHO'
      },
      regulamento: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      criteriosAvaliacao: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      votacaoAberta: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      resultadosLiberados: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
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
    await queryInterface.dropTable('fm_eventos');
  }
};

