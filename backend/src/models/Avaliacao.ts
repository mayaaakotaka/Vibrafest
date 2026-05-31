import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../instances/mysql';
import { Banda } from './Banda';
import { Usuario } from './Usuario';

export class Avaliacao extends Model {
  public id!: number;
  public nota!: number;
  public comentario!: string;
  public bandaId!: number;
  public juradoId!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Avaliacao.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    nota: {
      type: DataTypes.DECIMAL(3, 1),
      allowNull: false,
      validate: {
        min: 0,
        max: 10,
      },
    },
    comentario: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    bandaId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'fm_bandas',
        key: 'id',
      },
    },
    juradoId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'fm_usuarios',
        key: 'id',
      },
    },
  },
  {
    sequelize,
    tableName: 'fm_avaliacoes',
    timestamps: true,
  }
);

// Relacionamentos
Avaliacao.belongsTo(Banda, { foreignKey: 'bandaId', as: 'banda' });
Avaliacao.belongsTo(Usuario, { foreignKey: 'juradoId', as: 'jurado' });
Banda.hasMany(Avaliacao, { foreignKey: 'bandaId', as: 'avaliacoes' });
Usuario.hasMany(Avaliacao, { foreignKey: 'juradoId', as: 'avaliacoes' });

