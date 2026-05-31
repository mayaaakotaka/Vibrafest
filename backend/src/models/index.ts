import { sequelize } from '../instances/mysql';
import { Usuario } from './Usuario';
import { Evento } from './Evento';
import { Banda } from './Banda';
import { Avaliacao } from './Avaliacao';
import { Votacao } from './Votacao';
import { Plateia } from './Plateia';

// Importar para garantir que os relacionamentos sejam definidos
import './Banda';
import './Avaliacao';
import './Votacao';

export { sequelize, Usuario, Evento, Banda, Avaliacao, Votacao, Plateia };