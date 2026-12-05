import { E_Usuario } from '../entities/E_Usuario';

export class C_Login {
  // SD01: autenticar(email, senha)
  static autenticar(email, senha) {
    const usuario = E_Usuario.buscarPorEmail(email);
    if (!usuario) {
      return { autenticado: false, usuario: null, motivo: 'E-mail não encontrado.' };
    }
    if (usuario.senha && usuario.senha !== senha) {
      return { autenticado: false, usuario: null, motivo: 'Senha inválida.' };
    }
    return { autenticado: true, usuario, motivo: null };
  }
}