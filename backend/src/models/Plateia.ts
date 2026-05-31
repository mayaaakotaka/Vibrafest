import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../instances/mysql';

export class Plateia extends Model {
  public id!: number;
  public cpf!: string;
  public matricula!: string;
  public nome!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Plateia.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    cpf: {
      type: DataTypes.STRING(14),
      allowNull: true,
    },
    matricula: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    nome: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'fm_plateia',
    timestamps: true,
  }
);

