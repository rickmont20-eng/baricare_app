import { bancoDados } from '../database/BancoDadosSQLite';

export class E_Usuario {
  constructor(dados = {}) {
    this.id = dados.id ?? null;
    this.nome = dados.nome ?? '';
    this.email = dados.email ?? '';
    this.senha = dados.senha ?? '';
    this.idade = Number(dados.idade) || 35;
    this.sexoBiologico = dados.sexo_biologico ?? dados.sexoBiologico ?? 'FEMININO';
    this.alturaCm = Number(dados.altura_cm ?? dados.alturaCm) || 165;
    this.pesoInicialKg = Number(dados.peso_inicial_kg ?? dados.pesoInicialKg) || 85;
    this.pesoAtualKg = Number(dados.peso_atual_kg ?? dados.pesoAtualKg) || this.pesoInicialKg;
    this.tipoCirurgia = dados.tipo_cirurgia ?? dados.tipoCirurgia ?? 'SLEEVE';
    const comorbBruta = dados.comorbidades;
    this.comorbidades = Array.isArray(comorbBruta)
      ? comorbBruta
      : typeof comorbBruta === 'string' && comorbBruta.length > 0
      ? JSON.parse(comorbBruta)
      : [];
    this.dataCirurgia = dados.data_cirurgia ?? dados.dataCirurgia ?? '';
    this.status = dados.status ?? 'ATIVO';
  }

  // SD01 & SD02: buscarPorEmail(email)
  static buscarPorEmail(email) {
    const row = bancoDados.consultarUm(
      'SELECT * FROM usuarios WHERE LOWER(email) = LOWER(?);',
      [email.trim()]
    );
    return row ? new E_Usuario(row) : null;
  }

  // SD02: criarNovoUsuario()
  criarNovoUsuario() {
    const res = bancoDados.executar(
      `INSERT INTO usuarios (
        nome, email, senha, idade, sexo_biologico, altura_cm,
        peso_inicial_kg, peso_atual_kg, tipo_cirurgia, comorbidades, data_cirurgia, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        this.nome,
        this.email,
        this.senha,
        this.idade,
        this.sexoBiologico,
        this.alturaCm,
        this.pesoInicialKg,
        this.pesoAtualKg,
        this.tipoCirurgia,
        JSON.stringify(this.comorbidades),
        this.dataCirurgia,
        this.status,
      ]
    );
    this.id = res.lastInsertRowid;
    return true;
  }

  // SD09: consultarDadosUsuario()
  static consultarDadosUsuario(usuarioId) {
    const row = bancoDados.consultarUm(
      'SELECT * FROM usuarios WHERE id = ?;',
      [usuarioId]
    );
    return row ? new E_Usuario(row) : null;
  }

  atualizarPesoAtual(novoPesoKg) {
    this.pesoAtualKg = Number(novoPesoKg);
    bancoDados.executar(
      'UPDATE usuarios SET peso_atual_kg = ? WHERE id = ?;',
      [this.pesoAtualKg, this.id]
    );
  }

  // SD09: calcularDiasPosOp() : int
  calcularDiasPosOp(dataReferencia = new Date()) {
    if (!this.dataCirurgia) return 0;
    const inicio = new Date(`${this.dataCirurgia}T00:00:00`);
    const atual = new Date(
      dataReferencia.getFullYear(),
      dataReferencia.getMonth(),
      dataReferencia.getDate()
    );
    const diffMs = atual.getTime() - inicio.getTime();
    return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
  }

  // SD09: obterFaseAtualDieta() : faseDieta
  obterFaseAtualDieta(dataReferencia = new Date()) {
    const dias = this.calcularDiasPosOp(dataReferencia);
    if (dias <= 14) {
      return {
        codigo: 'FASE 1 DE 5',
        nome: 'Dieta Líquida Coada',
        resumo: 'Caldos claros, água e líquidos coados em pequenos goles.',
        faltamDias: Math.max(0, 14 - dias),
      };
    }
    if (dias <= 30) {
      return {
        codigo: 'FASE 2 DE 5',
        nome: 'Dieta Líquida Completa',
        resumo: 'Líquidos nutritivos, shakes proteicos e hidratação fracionada.',
        faltamDias: Math.max(0, 30 - dias),
      };
    }
    if (dias <= 45) {
      return {
        codigo: 'FASE 3 DE 5',
        nome: 'Dieta Pastosa',
        resumo: 'Purês, mingaus e proteínas de consistência macia.',
        faltamDias: Math.max(0, 45 - dias),
      };
    }
    if (dias <= 60) {
      return {
        codigo: 'FASE 4 DE 5',
        nome: 'Dieta Branda',
        resumo: 'Alimentos cozidos e macios, mastigação lenta e atenta.',
        faltamDias: Math.max(0, 60 - dias),
      };
    }
    return {
      codigo: 'FASE 5 DE 5',
      nome: 'Adaptação Geral',
      resumo: 'Refeições pequenas e fracionadas com foco proteico.',
      faltamDias: 0,
    };
  }

  // SD09 & RF06: calcularMetaHidratacaoDiaria() : double
  calcularMetaHidratacaoDiaria() {
    const fatorSexo = this.sexoBiologico === 'MASCULINO' ? 1.1 : 1.0;
    if (this.idade >= 60) {
      const metaIdoso = Math.round(this.pesoAtualKg * 25 * fatorSexo);
      return Math.max(1400, Math.min(metaIdoso, 2200));
    }
    const meta = Math.round(this.pesoAtualKg * 35 * fatorSexo);
    return Math.max(1500, Math.min(meta, 3500));
  }

  obterDoseGoleSugeridaMl() {
    return this.idade >= 60 ? 30 : 50;
  }

  deveExibirCardAnticoncepcional() {
    return this.sexoBiologico === 'FEMININO' && this.idade < 50;
  }

  obterAdaptacoesClinicas() {
    const itens = [];

    if (this.idade >= 60) {
      itens.push(
        `Protocolo idoso (${this.idade} anos): gole sugerido de ${this.obterDoseGoleSugeridaMl()} ml e monitoramento de hidratação fracionada.`
      );
    }

    if (this.tipoCirurgia === 'BYPASS') {
      itens.push(
        'Cirurgia Bypass Gástrico: maior risco de má absorção de ferro, cálcio, vitamina B12 e vitamina D.'
      );
    } else {
      itens.push(
        'Cirurgia Sleeve Gástrico: capacidade gástrica reduzida; priorize proteína e mastigação lenta.'
      );
    }

    if (this.comorbidades.includes('Diabetes')) {
      itens.push(
        'Comorbidade Diabetes: monitore glicemia com frequência durante mudanças de consistência da dieta.'
      );
    }
    if (this.comorbidades.includes('Hipertensão')) {
      itens.push(
        'Comorbidade Hipertensão: acompanhe a pressão arterial e evite excesso de sódio em caldos industrializados.'
      );
    }
    if (this.comorbidades.includes('Anemia')) {
      itens.push(
        'Comorbidade Anemia: atenção redobrada à reposição de ferro e ao intervalo de 2h em relação ao cálcio (RN15).'
      );
    }
    if (this.comorbidades.includes('Hipotireoidismo')) {
      itens.push(
        'Comorbidade Hipotireoidismo: levotiroxina costuma exigir jejum/distanciamento de cálcio, ferro e refeições.'
      );
    }

    return itens;
  }
}