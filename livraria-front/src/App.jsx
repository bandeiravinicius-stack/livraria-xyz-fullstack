import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import BarraBusca from './components/BarraBusca';
import CardLivro from './components/CardLivro';
import Carrinho from './components/Carrinho';

function App() {
  const [quantidadeCarrinho, setQuantidadeCarrinho] = useState(0);
  const [livros, setLivros] = useState([]);
  const [busca, setBusca] = useState("");
  const [mostrarCarrinho, setMostrarCarrinho] = useState(false);
  const [dadosCarrinho, setDadosCarrinho] = useState({ itens: [], totalGeral: 0 });
  const [pedidoFinalizado, setPedidoFinalizado] = useState(null);
  const [mensagemErro, setMensagemErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    fetch('http://localhost:3000/livros')
      .then((res) => res.json())
      .then((dados) => setLivros(dados))
      .catch((erro) => console.error("Erro ao carregar livros:", erro));
  }, []);

  function buscarLivros() {
    const url = busca.trim()
      ? `http://localhost:3000/livros?autor=${encodeURIComponent(busca.trim())}`
      : 'http://localhost:3000/livros';

    fetch(url)
      .then((res) => res.json())
      .then((dados) => setLivros(dados))
      .catch((erro) => console.error("Erro na busca:", erro));
  }

  function carregarCarrinho() {
    fetch('http://localhost:3000/carrinho')
      .then((res) => res.json())
      .then((dados) => {
        setDadosCarrinho(dados);
        setMostrarCarrinho(true);
      })
      .catch((erro) => console.error("Erro ao carregar carrinho:", erro));
  }

  function adicionarAoCarrinho(livroId) {
    setMensagemErro("");
    setCarregando(true);

    fetch('http://localhost:3000/carrinho', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ livroId, quantidade: 1 })
    })
      .then((res) => res.json())
      .then((dados) => {
        const totalItens = dados.carrinho.reduce((acc, item) => acc + item.quantidade, 0);
        setQuantidadeCarrinho(totalItens);
        if (mostrarCarrinho) {
          carregarCarrinho();
        }
      })
      .catch((erro) => console.error('Erro ao adicionar ao carrinho:', erro))
      .finally(() => {
        setCarregando(false);
      });
  }

  function removerDoCarrinho(livroId) {
    fetch(`http://localhost:3000/carrinho/${livroId}`, {
      method: 'DELETE'
    })
      .then((res) => res.json())
      .then((dados) => {
        const totalItens = dados.carrinho
          ? dados.carrinho.reduce((acc, item) => acc + item.quantidade, 0)
          : 0;
        setQuantidadeCarrinho(totalItens);
        carregarCarrinho();
      })
      .catch((err) => console.error('Erro ao remover do carrinho:', err));
  }

  function finalizarCheckout() {
    setMensagemErro("");

    fetch('http://localhost:3000/checkout', {
      method: 'POST'
    })
      .then(async (res) => {
        const dados = await res.json();
        if (!res.ok) {
          throw new Error(dados.erro || 'Falha ao processar pedido');
        }
        return dados;
      })
      .then((dados) => {
        setPedidoFinalizado(dados.pedido);
        setDadosCarrinho({ itens: [], totalGeral: 0 });
        setQuantidadeCarrinho(0);
      })
      .catch((err) => {
        setMensagemErro(err.message);
        console.error('Erro ao finalizar compra:', err);
      });
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <Navbar
        quantidadeCarrinho={quantidadeCarrinho}
        onAbrirCarrinho={carregarCarrinho}
        totalLivros={livros.length}
      />

      <BarraBusca
        busca={busca}
        setBusca={setBusca}
        onBuscar={buscarLivros}
      />

      <main>
        {livros.map((livro) => (
          <CardLivro
            key={livro.id}
            id={livro.id}
            titulo={livro.titulo}
            autor={livro.autor}
            preco={livro.preco}
            onComprar={adicionarAoCarrinho}
            carregando={carregando}
          />
        ))}
      </main>

      <Carrinho
        mostrarCarrinho={mostrarCarrinho}
        dadosCarrinho={dadosCarrinho}
        onRemover={removerDoCarrinho}
        onCheckout={finalizarCheckout}
        mensagemErro={mensagemErro}
        pedidoFinalizado={pedidoFinalizado}
      />
    </div>
  );
}

export default App;
