import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../instances/mysql';
import { Banda } from './Banda';
import { Plateia } from './Plateia';
import { Evento } from './Evento';

export class Votacao extends Model {
  public id!: number;
  public bandaId!: number;
  public plateiaId!: number;
  public eventoId!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Votacao.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    bandaId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'fm_bandas',
        key: 'id',
      },
    },
    plateiaId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'fm_plateia',
        key: 'id',
      },
    },
    eventoId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'fm_eventos',
        key: 'id',
      },
    },
  },
  {
    sequelize,
    tableName: 'fm_votacoes',
    timestamps: true,
  }
);

// Relacionamentos
Votacao.belongsTo(Banda, { foreignKey: 'bandaId', as: 'banda' });
Votacao.belongsTo(Plateia, { foreignKey: 'plateiaId', as: 'plateia' });
Votacao.belongsTo(Evento, { foreignKey: 'eventoId', as: 'evento' });
Banda.hasMany(Votacao, { foreignKey: 'bandaId', as: 'votacoes' });
Plateia.hasMany(Votacao, { foreignKey: 'plateiaId', as: 'votacoes' });
Evento.hasMany(Votacao, { foreignKey: 'eventoId', as: 'votacoes' });

