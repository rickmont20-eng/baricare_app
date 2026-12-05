import { E_Usuario } from '../entities/E_Usuario';
import { E_Suplemento } from '../entities/E_Suplemento';
import { E_HistoricoPeso } from '../entities/E_HistoricoPeso';

export class C_CadastrarUsuario {
  // SD02: cadastrarNovoUsuario(dados)
  static cadastrarNovoUsuario(dados) {
    const emailExistente = E_Usuario.buscarPorEmail(dados.email);
    if (emailExistente) {
      return {
        sucesso: false,
        emailExistente: true,
        usuario: null,
        mensagem: 'Já existe um usuário cadastrado com este e-mail.',
      };
    }

    const novoUsuario = new E_Usuario({
      nome: dados.nome,
      email: dados.email,
      senha: dados.senha || '123456',
      idade: dados.idade,
      sexoBiologico: dados.sexoBiologico,
      alturaCm: dados.alturaCm,
      pesoInicialKg: dados.pesoInicialKg,
      pesoAtualKg: dados.pesoInicialKg,
      tipoCirurgia: dados.tipoCirurgia,
      comorbidades: dados.comorbidades || [],
      dataCirurgia: dados.dataCirurgia,
      status: 'ATIVO',
    });

    novoUsuario.criarNovoUsuario();

    // Registra peso inicial na data da cirurgia
    const pesoInicial = new E_HistoricoPeso({
      usuarioId: novoUsuario.id,
      pesoKg: novoUsuario.pesoInicialKg,
      dataRegistro: novoUsuario.dataCirurgia,
      observacao: 'Dia da cirurgia',
    });
    pesoInicial.salvarPeso();

    // Protocolo base de suplementos do paciente
    const suplementosBase = [
      { nome: 'Polivitamínico Bariátrico', nutriente: 'MULTIVITAMINICO', horarioAgendado: '09:00' },
      { nome: 'Cálcio + Vitamina D', nutriente: 'CALCIO', horarioAgendado: '14:00' },
      { nome: 'Quelato de Ferro', nutriente: 'FERRO', horarioAgendado: '16:15' },
    ];
    suplementosBase.forEach((s) => {
      const sup = new E_Suplemento({
        usuarioId: novoUsuario.id,
        nome: s.nome,
        nutriente: s.nutriente,
        horarioAgendado: s.horarioAgendado,
        status: 'PENDENTE',
      });
      sup.salvar();
    });

    return {
      sucesso: true,
      emailExistente: false,
      usuario: novoUsuario,
      mensagem: 'Cadastro realizado com sucesso!',
    };
  }
}