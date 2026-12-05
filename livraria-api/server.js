const express = require('express');
const cors = require('cors');
const db = require('../livraria-db/db');

const app = express();

app.use(cors());
app.use(express.json());

// 1. Listar todos os livros ou filtrar por ?autor=...
app.get('/livros', (req, res) => {
  if (req.query.autor) {
    const autorBuscado = `%${req.query.autor.toLowerCase()}%`;
    const filtrados = db
      .prepare('SELECT * FROM livros WHERE LOWER(autor) LIKE ?')
      .all(autorBuscado);
    return res.json(filtrados);
  }

  const livros = db.prepare('SELECT * FROM livros').all();
  res.json(livros);
});

// 2. Buscar um livro específico pelo ID
app.get('/livros/:id', (req, res) => {
  const livro = db
    .prepare('SELECT * FROM livros WHERE id = ?')
    .get(req.params.id);

  if (!livro) {
    return res.status(404).json({ erro: 'Livro não encontrado' });
  }

  res.json(livro);
});

// 3. Listar itens do carrinho persistido e calcular totalGeral
app.get('/carrinho', (req, res) => {
  const itens = db.listarCarrinho.all();
  const totalGeral = itens.reduce((acc, item) => acc + item.subtotal, 0);
  res.json({
    itens,
    totalGeral: Math.round(totalGeral * 100) / 100
  });
});

// 4. Adicionar ou incrementar item no carrinho
app.post('/carrinho', (req, res) => {
  const { livroId, quantidade } = req.body;

  if (!livroId || !quantidade || quantidade <= 0) {
    return res.status(400).json({ erro: 'livroId e quantidade válida (> 0) são obrigatórios' });
  }

  const livroExiste = db.prepare('SELECT id FROM livros WHERE id = ?').get(livroId);
  if (!livroExiste) {
    return res.status(400).json({ erro: 'Livro não encontrado no catálogo' });
  }

  db.adicionarAoCarrinho.run(livroId, Number(quantidade));
  const itensAtualizados = db.listarCarrinho.all();
  res.status(201).json({
    mensagem: 'Item adicionado ao carrinho com sucesso!',
    carrinho: itensAtualizados
  });
});

// 5. Remover um livro específico do carrinho validando info.changes
app.delete('/carrinho/:id', (req, res) => {
  const info = db.removerDoCarrinho.run(req.params.id);

  if (info.changes === 0) {
    return res.status(404).json({ erro: 'Item não encontrado no carrinho' });
  }

  const carrinhoAtualizado = db.listarCarrinho.all();
  res.json({
    mensagem: 'Item removido do carrinho com sucesso!',
    carrinho: carrinhoAtualizado
  });
});

// 6. Finalizar compra com transação atômica no SQLite
app.post('/checkout', (req, res) => {
  const itens = db.listarCarrinho.all();
  if (itens.length === 0) {
    return res.status(400).json({ erro: 'O carrinho está vazio' });
  }

  const total = itens.reduce((acc, item) => acc + item.subtotal, 0);
  const idPedido = 'ped-' + Date.now();
  const pedido = db.finalizarCheckout(idPedido, Math.round(total * 100) / 100, itens);

  res.status(200).json({
    mensagem: 'Pedido finalizado com sucesso!',
    pedido
  });
});

// 7. Rota 404 geral (sempre no final)
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});

app.listen(3000, () => {
  console.log('API da Livraria XYZ rodando em http://localhost:3000');
});