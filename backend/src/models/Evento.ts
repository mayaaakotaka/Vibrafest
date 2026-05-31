import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../instances/mysql';

export class Evento extends Model {
  public id!: number;
  public nome!: string;
  public data!: Date;
  public descricao!: string;
  public status!: 'RASCUNHO' | 'INSCRICOES_ABERTAS' | 'INSCRICOES_ENCERRADAS' | 'EM_ANDAMENTO' | 'FINALIZADO';
  public regulamento!: string;
  public criteriosAvaliacao!: string;
  public votacaoAberta!: boolean;
  public resultadosLiberados!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Evento.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    nome: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    data: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    descricao: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('RASCUNHO', 'INSCRICOES_ABERTAS', 'INSCRICOES_ENCERRADAS', 'EM_ANDAMENTO', 'FINALIZADO'),
      allowNull: false,
      defaultValue: 'RASCUNHO',
    },
    regulamento: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    criteriosAvaliacao: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    votacaoAberta: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    resultadosLiberados: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    sequelize,
    tableName: 'fm_eventos',
    timestamps: true,
  }
);

