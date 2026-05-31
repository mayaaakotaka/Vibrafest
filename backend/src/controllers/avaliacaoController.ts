import { Request, Response } from 'express';
import { Avaliacao } from '../models/Avaliacao';
import { Banda } from '../models/Banda';
import { Usuario } from '../models/Usuario';

export const create = async (req: Request, res: Response) => {
  try {
    const { nota, comentario, bandaId, juradoId } = req.body;

    if (!nota || !bandaId || !juradoId) {
      return res.status(400).json({ message: 'Campos obrigatórios não enviados.' });
    }

    if (nota < 0 || nota > 10) {
      return res.status(400).json({ message: 'A nota deve estar entre 0 e 10.' });
    }

    // Verificar se o jurado existe e é do tipo JURADO ou ADMIN
    const jurado = await Usuario.findByPk(juradoId);
    if (!jurado || (jurado.tipo !== 'JURADO' && jurado.tipo !== 'ADMIN')) {
      return res.status(403).json({ message: 'Apenas jurados podem avaliar bandas.' });
    }

    // Verificar se já existe avaliação deste jurado para esta banda
    const avaliacaoExistente = await Avaliacao.findOne({
      where: { bandaId, juradoId },
    });

    if (avaliacaoExistente) {
      // Atualizar avaliação existente
      await avaliacaoExistente.update({ nota, comentario });
      
      // Atualizar status da banda
      const banda = await Banda.findByPk(bandaId);
      if (banda) {
        await banda.update({ status: 'AVALIADA' });
      }

      return res.status(200).json({ message: 'Avaliação atualizada com sucesso!', avaliacao: avaliacaoExistente });
    }

    const avaliacao = await Avaliacao.create({
      nota,
      comentario: comentario || '',
      bandaId,
      juradoId,
    });

    // Atualizar status da banda
    const banda = await Banda.findByPk(bandaId);
    if (banda) {
      await banda.update({ status: 'AVALIADA' });
    }

    return res.status(201).json({ message: 'Avaliação criada com sucesso!', avaliacao });
  } catch (error) {
    console.error('Erro ao criar avaliação:', error);
    return res.status(500).json({
      message: 'Erro interno do servidor.',
      error: (error as Error).message,
    });
  }
};

export const index = async (req: Request, res: Response) => {
  try {
    const { bandaId, juradoId } = req.query;
    const where: any = {};

    if (bandaId) where.bandaId = bandaId;
    if (juradoId) where.juradoId = juradoId;

    const avaliacoes = await Avaliacao.findAll({
      where,
      include: [
        { association: 'banda', attributes: ['id', 'nomeBanda', 'nomeMusica'] },
        { association: 'jurado', attributes: ['id', 'nome', 'email'] },
      ],
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({ avaliacoes });
  } catch (error) {
    console.error('Erro ao buscar avaliações:', error);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
};

export const getMediaBanda = async (req: Request, res: Response) => {
  try {
    const { bandaId } = req.params;

    const avaliacoes = await Avaliacao.findAll({
      where: { bandaId },
    });

    if (avaliacoes.length === 0) {
      return res.status(200).json({ media: 0, quantidade: 0 });
    }

    const soma = avaliacoes.reduce((acc, av) => acc + parseFloat(av.nota.toString()), 0);
    const media = soma / avaliacoes.length;

    return res.status(200).json({ media: media.toFixed(2), quantidade: avaliacoes.length });
  } catch (error) {
    console.error('Erro ao calcular média:', error);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
};

