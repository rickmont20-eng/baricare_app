import * as sqlJsModule from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import schemaSql from './schema.sql?raw';

const DB_STORAGE_KEY = 'baricare_sqlite_db_v1';
const DEVICE_SECRET = 'BariCare#2026$SQLiteVault';

function cifrarBinario(bytes) {
  const chave = new TextEncoder().encode(DEVICE_SECRET);
  const cifrado = bytes.map(
    (b, i) => b ^ chave[i % chave.length] ^ ((i * 31) & 0xff)
  );
  let bin = '';
  for (let i = 0; i < cifrado.length; i++) {
    bin += String.fromCharCode(cifrado[i]);
  }
  return 'SQLITE_ENC::' + btoa(bin);
}

function decifrarBinario(payload) {
  if (!payload || !payload.startsWith('SQLITE_ENC::')) return null;
  const bin = atob(payload.slice(12));
  const bytes = new Uint8Array(bin.length);
  const chave = new TextEncoder().encode(DEVICE_SECRET);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i) ^ chave[i % chave.length] ^ ((i * 31) & 0xff);
  }
  return bytes;
}

class BancoDadosSQLite {
  constructor() {
    this.db = null;
    this.promessaInicializacao = null;
  }

  async inicializar() {
    if (this.db) return this.db;
    if (this.promessaInicializacao) return this.promessaInicializacao;

    this.promessaInicializacao = (async () => {
      const initSqlJs = sqlJsModule.default || sqlJsModule;
      if (typeof initSqlJs !== 'function') {
        throw new Error('Não foi possível carregar a função initSqlJs do pacote sql.js.');
      }

      const SQL = await initSqlJs({
        locateFile: () => wasmUrl,
      });

      const salvo = localStorage.getItem(DB_STORAGE_KEY);
      const bytesSalvos = decifrarBinario(salvo);

      this.db = bytesSalvos ? new SQL.Database(bytesSalvos) : new SQL.Database();
      this.db.run('PRAGMA foreign_keys = ON;');
      this.db.run(schemaSql);
      this.persistirEmMemoria();
      return this.db;
    })();

    return this.promessaInicializacao;
  }

  persistirEmMemoria() {
    if (!this.db) return;
    const binario = this.db.export();
    localStorage.setItem(DB_STORAGE_KEY, cifrarBinario(binario));
  }

  executar(sql, params = []) {
    if (!this.db) throw new Error('BancoDadosSQLite não inicializado.');
    this.db.run(sql, params);
    const resId = this.db.exec('SELECT last_insert_rowid() AS id;');
    const lastId = resId[0]?.values?.[0]?.[0] ?? null;
    this.persistirEmMemoria();
    return { lastInsertRowid: lastId };
  }

  consultarTodos(sql, params = []) {
    if (!this.db) throw new Error('BancoDadosSQLite não inicializado.');
    const stmt = this.db.prepare(sql);
    stmt.bind(params);
    const linhas = [];
    while (stmt.step()) {
      linhas.push(stmt.getAsObject());
    }
    stmt.free();
    return linhas;
  }

  consultarUm(sql, params = []) {
    const linhas = this.consultarTodos(sql, params);
    return linhas.length > 0 ? linhas[0] : null;
  }
}

export const bancoDados = new BancoDadosSQLite();