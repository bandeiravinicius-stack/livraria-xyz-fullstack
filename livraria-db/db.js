const Database = require('better-sqlite3');

const db = new Database('livraria.db');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS livros (
    id TEXT PRIMARY KEY,
    titulo TEXT NOT NULL,
    autor TEXT NOT NULL,
    preco REAL NOT NULL
  );

  CREATE TABLE IF NOT EXISTS carrinho (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    livro_id TEXT NOT NULL UNIQUE,
    quantidade INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (livro_id) REFERENCES livros(id)
  );

  CREATE TABLE IF NOT EXISTS pedidos (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    total REAL NOT NULL,
    itens TEXT NOT NULL
  );
`);

const inserir = db.prepare('INSERT OR IGNORE INTO livros (id, titulo, autor, preco) VALUES (?, ?, ?, ?)');

inserir.run('sally-adventure', 'As Aventuras de Sally', 'A. Writer', 39.90);
inserir.run('chef-dave', 'A Cozinha do Dave', 'D. Chef', 29.50);
inserir.run('react-pro', 'Dominando React', 'C. Coder', 59.00);

const adicionarAoCarrinho = db.prepare(`
  INSERT INTO carrinho (livro_id, quantidade)
  VALUES (?, ?)
  ON CONFLICT(livro_id) DO UPDATE SET quantidade = quantidade + excluded.quantidade
`);

const listarCarrinho = db.prepare(`
  SELECT 
    c.livro_id AS livroId,
    l.titulo,
    l.preco,
    c.quantidade,
    ROUND(l.preco * c.quantidade, 2) AS subtotal
  FROM carrinho c
  JOIN livros l ON c.livro_id = l.id
`);

const removerDoCarrinho = db.prepare(`
  DELETE FROM carrinho WHERE livro_id = ?
`);

const limparCarrinho = db.prepare(`
  DELETE FROM carrinho
`);

const salvarPedidoQuery = db.prepare(`
  INSERT INTO pedidos (id, data, total, itens)
  VALUES (?, ?, ?, ?)
`);

const finalizarCheckout = db.transaction((idPedido, total, itens) => {
  const dataHora = new Date().toISOString();
  salvarPedidoQuery.run(idPedido, dataHora, total, JSON.stringify(itens));
  limparCarrinho.run();
  return {
    id: idPedido,
    data: dataHora,
    total,
    itens
  };
});

db.adicionarAoCarrinho = adicionarAoCarrinho;
db.listarCarrinho = listarCarrinho;
db.removerDoCarrinho = removerDoCarrinho;
db.limparCarrinho = limparCarrinho;
db.finalizarCheckout = finalizarCheckout;

console.log('Banco de dados livraria.db conectado e inicializado!');

module.exports = db;