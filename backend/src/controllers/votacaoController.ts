import { Request, Response } from 'express';
import { Votacao } from '../models/Votacao';
import { Banda } from '../models/Banda';
import { Evento } from '../models/Evento';
import { Plateia } from '../models/Plateia';

export const create = async (req: Request, res: Response) => {
  try {
    const { bandaId, plateiaId, eventoId } = req.body;

    if (!bandaId || !plateiaId || !eventoId) {
      return res.status(400).json({ message: 'Campos obrigatórios não enviados.' });
    }

    // Verificar se o evento existe e está com votação aberta
    const evento = await Evento.findByPk(eventoId);
    if (!evento) {
      return res.status(404).json({ message: 'Evento não encontrado.' });
    }
    if (!evento.votacaoAberta) {
      return res.status(400).json({ message: 'A votação para este evento está encerrada.' });
    }

    // Verificar se a plateia já votou neste evento
    const votoExistente = await Votacao.findOne({
      where: { plateiaId, eventoId },
    });

    if (votoExistente) {
      // Atualizar voto existente
      await votoExistente.update({ bandaId });
      return res.status(200).json({ message: 'Voto atualizado com sucesso!', votacao: votoExistente });
    }

    const votacao = await Votacao.create({
      bandaId,
      plateiaId,
      eventoId,
    });

    return res.status(201).json({ message: 'Voto registrado com sucesso!', votacao });
  } catch (error) {
    console.error('Erro ao criar votação:', error);
    return res.status(500).json({
      message: 'Erro interno do servidor.',
      error: (error as Error).message,
    });
  }
};

export const index = async (req: Request, res: Response) => {
  try {
    const { eventoId, bandaId } = req.query;
    const where: any = {};

    if (eventoId) where.eventoId = eventoId;
    if (bandaId) where.bandaId = bandaId;

    const votacoes = await Votacao.findAll({
      where,
      include: [
        { association: 'banda', attributes: ['id', 'nomeBanda', 'nomeMusica'] },
        { association: 'plateia', attributes: ['id', 'nome', 'cpf', 'matricula'] },
      ],
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({ votacoes });
  } catch (error) {
    console.error('Erro ao buscar votações:', error);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
};

export const getResultados = async (req: Request, res: Response) => {
  try {
    const { eventoId } = req.params;

    const evento = await Evento.findByPk(eventoId);
    if (!evento) {
      return res.status(404).json({ message: 'Evento não encontrado.' });
    }

    // Buscar todas as bandas do evento
    const bandas = await Banda.findAll({
      where: { eventoId },
      include: [
        { association: 'avaliacoes', attributes: ['nota', 'comentario'] },
        { association: 'votacoes', attributes: ['id'] },
      ],
    });

    // Calcular resultados
    const resultados = bandas.map(banda => {
      const bandaData = banda.toJSON();
      
      // Média das avaliações dos jurados
      const avaliacoes = bandaData.avaliacoes || [];
      const somaAvaliacoes = avaliacoes.reduce((acc: number, av: any) => acc + parseFloat(av.nota), 0);
      const mediaJurados = avaliacoes.length > 0 ? somaAvaliacoes / avaliacoes.length : 0;

      // Quantidade de votos da plateia
      const votosPlateia = bandaData.votacoes?.length || 0;

      // Média final (70% jurados + 30% plateia normalizado)
      // Normalizar votos da plateia para escala 0-10 (assumindo máximo de 100 votos = 10)
      const notaPlateia = Math.min((votosPlateia / 10), 10);
      const mediaFinal = (mediaJurados * 0.7) + (notaPlateia * 0.3);

      return {
        bandaId: bandaData.id,
        nomeBanda: bandaData.nomeBanda,
        nomeMusica: bandaData.nomeMusica,
        mediaJurados: mediaJurados.toFixed(2),
        votosPlateia,
        mediaFinal: mediaFinal.toFixed(2),
      };
    });

    // Ordenar por média final
    resultados.sort((a, b) => parseFloat(b.mediaFinal) - parseFloat(a.mediaFinal));

    return res.status(200).json({ resultados });
  } catch (error) {
    console.error('Erro ao buscar resultados:', error);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
};

