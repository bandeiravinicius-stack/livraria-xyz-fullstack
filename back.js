const http = require("node:http");

const livros = [
  { id: "sally-adventure", titulo: "As Aventuras de Sally", autor: "A. Writer", preco: 39.9 },
  { id: "dave-cooking", titulo: "A Cozinha do Dave", autor: "D. Chef", preco: 29.5 },
  { id: "tech-future", titulo: "O Futuro da Tecnologia", autor: "M. Turing", preco: 49.0 }
];

const carrinho = [];
const pedidos = [];

const headersPadrao = {
  "content-type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

const servidor = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, headersPadrao);
    return res.end();
  }

  const [caminho, query] = req.url.split("?");
  const params = new URLSearchParams(query || "");
  const partes = caminho.split("/");

  if (caminho === "/") {
    res.writeHead(200, headersPadrao);
    return res.end(JSON.stringify({ mensagem: "Bem-vindo à API da Livraria XYZ!" }));
  }

  if (caminho === "/livros" && req.method === "GET") {
    const autor = params.get("autor");
    const resultado = autor
      ? livros.filter((l) => l.autor.toLowerCase().includes(autor.toLowerCase()))
      : livros;
    res.writeHead(200, headersPadrao);
    return res.end(JSON.stringify(resultado));
  }

  if (caminho === "/carrinho" && req.method === "GET") {
    const itens = carrinho.map((c) => {
      const livro = livros.find((l) => l.id === c.livroId);
      return {
        livroId: c.livroId,
        titulo: livro ? livro.titulo : c.livroId,
        preco: livro ? livro.preco : 0,
        quantidade: c.quantidade,
        subtotal: livro ? Number((livro.preco * c.quantidade).toFixed(2)) : 0
      };
    });
    const totalGeral = Number(itens.reduce((acc, item) => acc + item.subtotal, 0).toFixed(2));
    res.writeHead(200, headersPadrao);
    return res.end(JSON.stringify({ itens, totalGeral }));
  }

  if (caminho === "/carrinho" && req.method === "POST") {
    let corpoBruto = "";
    req.on("data", (chunk) => {
      corpoBruto += chunk;
    });
    req.on("end", () => {
      try {
        const { livroId, quantidade } = JSON.parse(corpoBruto);
        const livro = livros.find((l) => l.id === livroId);
        if (!livro || !Number.isInteger(quantidade) || quantidade <= 0) {
          res.writeHead(400, headersPadrao);
          return res.end(JSON.stringify({ erro: "Dados inválidos" }));
        }

        const existente = carrinho.find((item) => item.livroId === livroId);
        if (existente) {
          existente.quantidade += quantidade;
        } else {
          carrinho.push({ livroId, quantidade });
        }

        res.writeHead(201, headersPadrao);
        return res.end(JSON.stringify({ mensagem: "Item adicionado ao carrinho!", carrinho }));
      } catch {
        res.writeHead(400, headersPadrao);
        return res.end(JSON.stringify({ erro: "JSON malformado" }));
      }
    });
    return;
  }

  if (partes[1] === "carrinho" && partes[2] && req.method === "DELETE") {
    const indice = carrinho.findIndex((item) => item.livroId === partes[2]);
    if (indice === -1) {
      res.writeHead(404, headersPadrao);
      return res.end(JSON.stringify({ erro: "Item não encontrado no carrinho" }));
    }

    carrinho.splice(indice, 1);
    res.writeHead(200, headersPadrao);
    return res.end(JSON.stringify({
      mensagem: "Item removido do carrinho com sucesso!",
      carrinho
    }));
  }

  if (caminho === "/checkout" && req.method === "POST") {
    if (carrinho.length === 0) {
      res.writeHead(400, headersPadrao);
      return res.end(JSON.stringify({ erro: "O carrinho está vazio" }));
    }

    const itens = carrinho.map((c) => {
      const livro = livros.find((l) => l.id === c.livroId);
      return {
        livroId: c.livroId,
        titulo: livro.titulo,
        preco: livro.preco,
        quantidade: c.quantidade,
        subtotal: Number((livro.preco * c.quantidade).toFixed(2))
      };
    });

    const total = Number(itens.reduce((acc, item) => acc + item.subtotal, 0).toFixed(2));
    const novoPedido = {
      id: "ped-" + Date.now(),
      data: new Date().toISOString(),
      itens,
      total
    };

    pedidos.push(novoPedido);
    carrinho.length = 0;

    res.writeHead(200, headersPadrao);
    return res.end(JSON.stringify({
      mensagem: "Pedido finalizado com sucesso!",
      pedido: novoPedido
    }));
  }

  res.writeHead(404, headersPadrao);
  res.end(JSON.stringify({ erro: "Rota não encontrada" }));
});

servidor.listen(3000, () => {
  console.log("Servidor rodando em http://localhost:3000");
});