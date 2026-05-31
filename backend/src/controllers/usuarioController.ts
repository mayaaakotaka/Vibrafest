import { Request, Response } from 'express';
import { Usuario } from 'models/Usuario';

export const create = async (req: Request, res: Response) => {
  try {
    const { nome, email, senha, tipo } = req.body;

    if (!nome) {
      return res.status(400).json({ message: "O campo 'nome' é obrigatório." });
    }

    if (!email || !senha || !tipo) {
      return res.status(400).json({ message: "Campos obrigatórios não enviados." });
    }

    const senhaHash = Usuario.hashPassword(senha);

    await Usuario.create({
      nome,
      email,
      senha: senhaHash,
      tipo,
    });

    return res.status(201).json({message: "Usuário criado com sucesso!"});
  } catch (error) {
    console.error("Erro ao criar usuário:", error);
    return res.status(500).json({
      message: "Erro interno do servidor.",
      error: (error as Error).message,
    });
  }
};

export const index = async (req: Request, res: Response) => {
  try {
    const usuarios = await Usuario.findAll();
    if (usuarios.length == 0) return res.status(400).json({ message: "Não tem ngm cadastrado" })
    return res.status(200).json({ usuarios: usuarios });
  } catch (error) {
    console.error('Erro ao buscar banco de horas:', error);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
  }
};

export const update = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { nome, email, senha, tipo } = req.body;

    const usuario = await Usuario.findByPk(id);

    if (!usuario) {
      return res.status(404).json({ message: "Usuário não encontrado." });
    }

    const senhaHash = senha ? Usuario.hashPassword(senha) : usuario.senha;

    await usuario.update({
      nome: nome ?? usuario.nome,
      email: email ?? usuario.email,
      senha: senhaHash,
      tipo: tipo ?? usuario.tipo,
    });

    return res.status(200).json({ message: "Usuário atualizado com sucesso." });
  } catch (error) {
    console.error("Erro ao atualizar usuário:", error);
    return res.status(500).json({
      message: "Erro interno do servidor.",
      error: (error as Error).message,
    });
  }
};

export const remove = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const usuario = await Usuario.findByPk(id);

    if (!usuario) {
      return res.status(404).json({ message: "Usuário não encontrado." });
    }

    await usuario.destroy();

    return res.status(200).json({ message: "Usuário excluído com sucesso." });
  } catch (error) {
    console.error("Erro ao excluir usuário:", error);
    return res.status(500).json({
      message: "Erro interno do servidor.",
      error: (error as Error).message,
    });
  }
};
