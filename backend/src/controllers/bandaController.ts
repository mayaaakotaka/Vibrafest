import { Request, Response } from 'express';
import { Banda } from '../models/Banda';
import { Evento } from '../models/Evento';

export const create = async (req: Request, res: Response) => {
  try {
    const { nomeBanda, integrantes, genero, nomeMusica, arquivoAudio, eventoId, usuarioId } = req.body;

    if (!nomeBanda || !integrantes || !genero || !nomeMusica || !arquivoAudio || !eventoId || !usuarioId) {
      return res.status(400).json({ message: 'Campos obrigatórios não enviados.' });
    }

    // Verificar se o evento existe e está com inscrições abertas
    const evento = await Evento.findByPk(eventoId);
    if (!evento) {
      return res.status(404).json({ message: 'Evento não encontrado.' });
    }
    if (evento.status !== 'INSCRICOES_ABERTAS') {
      return res.status(400).json({ message: 'As inscrições para este evento estão encerradas.' });
    }

    // Verificar se o usuário já tem uma banda cadastrada neste evento
    const bandaExistente = await Banda.findOne({
      where: { usuarioId, eventoId },
    });

    if (bandaExistente) {
      return res.status(400).json({ message: 'Você já possui uma banda cadastrada neste evento.' });
    }

    const banda = await Banda.create({
      nomeBanda,
      integrantes: JSON.stringify(integrantes),
      genero,
      nomeMusica,
      arquivoAudio,
      eventoId,
      usuarioId,
      status: 'PENDENTE',
    });

    return res.status(201).json({ message: 'Banda cadastrada com sucesso!', banda });
  } catch (error) {
    console.error('Erro ao criar banda:', error);
    return res.status(500).json({
      message: 'Erro interno do servidor.',
      error: (error as Error).message,
    });
  }
};

export const index = async (req: Request, res: Response) => {
  try {
    const { eventoId, usuarioId } = req.query;
    const where: any = {};

    if (eventoId) where.eventoId = eventoId;
    if (usuarioId) where.usuarioId = usuarioId;

    const bandas = await Banda.findAll({
      where,
      include: [
        { association: 'evento', attributes: ['id', 'nome', 'data'] },
        { association: 'usuario', attributes: ['id', 'nome', 'email'] },
      ],
      order: [['createdAt', 'DESC']],
    });

    // Converter integrantes de JSON string para objeto
    const bandasFormatadas = bandas.map(banda => {
      const bandaData = banda.toJSON();
      try {
        bandaData.integrantes = JSON.parse(bandaData.integrantes);
      } catch {
        bandaData.integrantes = [];
      }
      return bandaData;
    });

    return res.status(200).json({ bandas: bandasFormatadas });
  } catch (error) {
    console.error('Erro ao buscar bandas:', error);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
};

export const show = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const banda = await Banda.findByPk(id, {
      include: [
        { association: 'evento', attributes: ['id', 'nome', 'data'] },
        { association: 'usuario', attributes: ['id', 'nome', 'email'] },
      ],
    });

    if (!banda) {
      return res.status(404).json({ message: 'Banda não encontrada.' });
    }

    const bandaData = banda.toJSON();
    try {
      bandaData.integrantes = JSON.parse(bandaData.integrantes);
    } catch {
      bandaData.integrantes = [];
    }

    return res.status(200).json({ banda: bandaData });
  } catch (error) {
    console.error('Erro ao buscar banda:', error);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
};

export const update = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { nomeBanda, integrantes, genero, nomeMusica, arquivoAudio, status } = req.body;

    const banda = await Banda.findByPk(id);

    if (!banda) {
      return res.status(404).json({ message: 'Banda não encontrada.' });
    }

    // Verificar se o evento ainda está com inscrições abertas (se estiver editando)
    if (nomeBanda || integrantes || genero || nomeMusica || arquivoAudio) {
      const evento = await Evento.findByPk(banda.eventoId);
      if (evento && evento.status !== 'INSCRICOES_ABERTAS') {
        return res.status(400).json({ message: 'Não é possível editar a banda. As inscrições estão encerradas.' });
      }
    }

    await banda.update({
      nomeBanda: nomeBanda ?? banda.nomeBanda,
      integrantes: integrantes ? JSON.stringify(integrantes) : banda.integrantes,
      genero: genero ?? banda.genero,
      nomeMusica: nomeMusica ?? banda.nomeMusica,
      arquivoAudio: arquivoAudio ?? banda.arquivoAudio,
      status: status ?? banda.status,
    });

    return res.status(200).json({ message: 'Banda atualizada com sucesso.', banda });
  } catch (error) {
    console.error('Erro ao atualizar banda:', error);
    return res.status(500).json({
      message: 'Erro interno do servidor.',
      error: (error as Error).message,
    });
  }
};

export const remove = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const banda = await Banda.findByPk(id);

    if (!banda) {
      return res.status(404).json({ message: 'Banda não encontrada.' });
    }

    // Verificar se o evento ainda está com inscrições abertas
    const evento = await Evento.findByPk(banda.eventoId);
    if (evento && evento.status !== 'INSCRICOES_ABERTAS') {
      return res.status(400).json({ message: 'Não é possível cancelar a inscrição. As inscrições estão encerradas.' });
    }

    await banda.destroy();
    return res.status(200).json({ message: 'Inscrição cancelada com sucesso.' });
  } catch (error) {
    console.error('Erro ao excluir banda:', error);
    return res.status(500).json({
      message: 'Erro interno do servidor.',
      error: (error as Error).message,
    });
  }
};

