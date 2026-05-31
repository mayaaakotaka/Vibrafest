import { Request, Response } from 'express';
import { Evento } from '../models/Evento';

export const create = async (req: Request, res: Response) => {
  try {
    const { nome, data, descricao, status, regulamento, criteriosAvaliacao } = req.body;

    if (!nome || !data || !descricao || !regulamento || !criteriosAvaliacao) {
      return res.status(400).json({ message: 'Campos obrigatórios não enviados.' });
    }

    const evento = await Evento.create({
      nome,
      data,
      descricao,
      status: status || 'RASCUNHO',
      regulamento,
      criteriosAvaliacao,
      votacaoAberta: false,
      resultadosLiberados: false,
    });

    return res.status(201).json({ message: 'Evento criado com sucesso!', evento });
  } catch (error) {
    console.error('Erro ao criar evento:', error);
    return res.status(500).json({
      message: 'Erro interno do servidor.',
      error: (error as Error).message,
    });
  }
};

export const index = async (req: Request, res: Response) => {
  try {
    const eventos = await Evento.findAll({
      order: [['data', 'DESC']],
    });
    return res.status(200).json({ eventos });
  } catch (error) {
    console.error('Erro ao buscar eventos:', error);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
};

export const show = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const evento = await Evento.findByPk(id);

    if (!evento) {
      return res.status(404).json({ message: 'Evento não encontrado.' });
    }

    return res.status(200).json({ evento });
  } catch (error) {
    console.error('Erro ao buscar evento:', error);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
};

export const update = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { nome, data, descricao, status, regulamento, criteriosAvaliacao, votacaoAberta, resultadosLiberados } = req.body;

    const evento = await Evento.findByPk(id);

    if (!evento) {
      return res.status(404).json({ message: 'Evento não encontrado.' });
    }

    await evento.update({
      nome: nome ?? evento.nome,
      data: data ?? evento.data,
      descricao: descricao ?? evento.descricao,
      status: status ?? evento.status,
      regulamento: regulamento ?? evento.regulamento,
      criteriosAvaliacao: criteriosAvaliacao ?? evento.criteriosAvaliacao,
      votacaoAberta: votacaoAberta !== undefined ? votacaoAberta : evento.votacaoAberta,
      resultadosLiberados: resultadosLiberados !== undefined ? resultadosLiberados : evento.resultadosLiberados,
    });

    return res.status(200).json({ message: 'Evento atualizado com sucesso.', evento });
  } catch (error) {
    console.error('Erro ao atualizar evento:', error);
    return res.status(500).json({
      message: 'Erro interno do servidor.',
      error: (error as Error).message,
    });
  }
};

export const updateVotacao = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { votacaoAberta } = req.body;

    const evento = await Evento.findByPk(id);

    if (!evento) {
      return res.status(404).json({ message: 'Evento não encontrado.' });
    }

    await evento.update({ votacaoAberta });

    return res.status(200).json({ 
      message: votacaoAberta ? 'Votação aberta com sucesso!' : 'Votação encerrada com sucesso!',
      evento 
    });
  } catch (error) {
    console.error('Erro ao atualizar votação:', error);
    return res.status(500).json({
      message: 'Erro interno do servidor.',
      error: (error as Error).message,
    });
  }
};

export const remove = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const evento = await Evento.findByPk(id);

    if (!evento) {
      return res.status(404).json({ message: 'Evento não encontrado.' });
    }

    await evento.destroy();
    return res.status(200).json({ message: 'Evento excluído com sucesso.' });
  } catch (error) {
    console.error('Erro ao excluir evento:', error);
    return res.status(500).json({
      message: 'Erro interno do servidor.',
      error: (error as Error).message,
    });
  }
};

