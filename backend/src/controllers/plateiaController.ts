import { Request, Response } from 'express';
import { Plateia } from '../models/Plateia';

export const create = async (req: Request, res: Response) => {
  try {
    const { cpf, matricula, nome } = req.body;

    if (!nome) {
      return res.status(400).json({ message: 'O campo nome é obrigatório.' });
    }

    if (!cpf && !matricula) {
      return res.status(400).json({ message: 'É necessário informar CPF ou matrícula.' });
    }

    // Verificar se já existe plateia com mesmo CPF ou matrícula
    const where: any = {};
    if (cpf) where.cpf = cpf;
    if (matricula) where.matricula = matricula;

    const plateiaExistente = await Plateia.findOne({ where });

    if (plateiaExistente) {
      return res.status(200).json({ 
        message: 'Login realizado com sucesso!',
        plateia: plateiaExistente,
        isNew: false,
      });
    }

    const plateia = await Plateia.create({
      cpf: cpf || null,
      matricula: matricula || null,
      nome,
    });

    return res.status(201).json({ 
      message: 'Cadastro realizado com sucesso!',
      plateia,
      isNew: true,
    });
  } catch (error) {
    console.error('Erro ao criar/login plateia:', error);
    return res.status(500).json({
      message: 'Erro interno do servidor.',
      error: (error as Error).message,
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { cpf, matricula } = req.body;

    if (!cpf && !matricula) {
      return res.status(400).json({ message: 'É necessário informar CPF ou matrícula.' });
    }

    const where: any = {};
    if (cpf) where.cpf = cpf;
    if (matricula) where.matricula = matricula;

    const plateia = await Plateia.findOne({ where });

    if (!plateia) {
      return res.status(404).json({ message: 'CPF ou matrícula não encontrados. Faça seu cadastro primeiro.' });
    }

    return res.status(200).json({ 
      message: 'Login realizado com sucesso!',
      plateia,
    });
  } catch (error) {
    console.error('Erro ao fazer login plateia:', error);
    return res.status(500).json({
      message: 'Erro interno do servidor.',
      error: (error as Error).message,
    });
  }
};

export const index = async (req: Request, res: Response) => {
  try {
    const plateias = await Plateia.findAll({
      order: [['createdAt', 'DESC']],
    });
    return res.status(200).json({ plateias });
  } catch (error) {
    console.error('Erro ao buscar plateia:', error);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
};

