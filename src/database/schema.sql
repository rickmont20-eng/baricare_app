CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  senha TEXT NOT NULL,
  idade INTEGER NOT NULL,
  sexo_biologico TEXT NOT NULL,
  altura_cm REAL NOT NULL,
  peso_inicial_kg REAL NOT NULL,
  peso_atual_kg REAL NOT NULL,
  tipo_cirurgia TEXT NOT NULL,
  comorbidades TEXT NOT NULL,
  data_cirurgia TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ATIVO'
);

CREATE TABLE IF NOT EXISTS refeicoes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL,
  tipologia TEXT NOT NULL,
  horario TEXT NOT NULL,
  observacao TEXT,
  registrado_em TEXT NOT NULL,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

CREATE TABLE IF NOT EXISTS suplementos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL,
  nome TEXT NOT NULL,
  nutriente TEXT NOT NULL,
  horario_agendado TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDENTE',
  motivo_bloqueio TEXT DEFAULT '',
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

CREATE TABLE IF NOT EXISTS registros_hidratacao (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL,
  volume_ml INTEGER NOT NULL,
  data_dia TEXT NOT NULL,
  registrado_em TEXT NOT NULL,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

CREATE TABLE IF NOT EXISTS historico_peso (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL,
  peso_kg REAL NOT NULL,
  data_registro TEXT NOT NULL,
  observacao TEXT DEFAULT '',
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

CREATE TABLE IF NOT EXISTS intercorrencias_sintomas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL,
  tipologia TEXT NOT NULL,
  observacao TEXT,
  data_registro TEXT NOT NULL,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);