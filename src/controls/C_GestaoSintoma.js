import { E_IntercorrenciaSintoma } from '../entities/E_IntercorrenciaSintoma';

export class C_GestaoSintoma {
  // SD07: registrarIntercorrencia(tipologia, observacao)
  static registrarIntercorrencia(usuarioId, tipologia, observacao) {
    const sintoma = new E_IntercorrenciaSintoma({
      usuarioId,
      tipologia,
      observacao,
      dataRegistro: new Date().toISOString().split('T')[0],
    });
    sintoma.salvarIntercorrencia();
    return {
      sintoma,
      lista: E_IntercorrenciaSintoma.listarPorUsuario(usuarioId),
    };
  }
}