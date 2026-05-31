import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../instances/mysql';
import { Evento } from './Evento';
import { Usuario } from './Usuario';

export class Banda extends Model {
  public id!: number;
  public nomeBanda!: string;
  public integrantes!: string; // JSON string
  public genero!: string;
  public nomeMusica!: string;
  public arquivoAudio!: string;
  public status!: 'PENDENTE' | 'AVALIADA' | 'APROVADA' | 'REJEITADA';
  public eventoId!: number;
  public usuarioId!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Banda.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    nomeBanda: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    integrantes: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    genero: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    nomeMusica: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    arquivoAudio: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('PENDENTE', 'AVALIADA', 'APROVADA', 'REJEITADA'),
      allowNull: false,
      defaultValue: 'PENDENTE',
    },
    eventoId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'fm_eventos',
        key: 'id',
      },
    },
    usuarioId: {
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
    tableName: 'fm_bandas',
    timestamps: true,
  }
);

// Relacionamentos
Banda.belongsTo(Evento, { foreignKey: 'eventoId', as: 'evento' });
Banda.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'usuario' });
Evento.hasMany(Banda, { foreignKey: 'eventoId', as: 'bandas' });
Usuario.hasMany(Banda, { foreignKey: 'usuarioId', as: 'bandas' });

