import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../instances/mysql';
import bcrypt from 'bcrypt';

export class Usuario extends Model {
  public id!: number;
  public nome!: string;
  public email!: string;
  public senha!: string;
  public tipo!: 'ADMIN' | 'JURADO' | 'USUARIO';
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  public static hashPassword(senha: string): string {
    return bcrypt.hashSync(senha, 10);
  }

  public static isPasswordValid(senha: string, hash: string): boolean {
    return bcrypt.compareSync(senha, hash);
  }
}

Usuario.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    nome: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    senha: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    tipo: {
      type: DataTypes.ENUM('ADMIN', 'JURADO', 'USUARIO'),
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'fm_usuarios',
    timestamps: true,
  }
);