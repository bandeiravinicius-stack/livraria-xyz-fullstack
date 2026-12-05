function CardLivro({ id, titulo, autor, preco, onComprar, carregando }) {
  return (
    <div style={{
      border: "1px solid #ccc",
      borderRadius: "8px",
      padding: "16px",
      marginBottom: "12px",
      maxWidth: "340px"
    }}>
      <h2 style={{ margin: "0 0 8px 0" }}>{titulo}</h2>
      <p style={{ margin: "4px 0" }}><strong>Autor:</strong> {autor}</p>
      <p style={{ margin: "4px 0 12px 0" }}>
        <strong>Preço:</strong> R$ {Number(preco).toFixed(2).replace(".", ",")}
      </p>
      <button
        onClick={() => onComprar(id)}
        disabled={carregando}
        style={{
          marginTop: '8px',
          padding: '8px 16px',
          backgroundColor: carregando ? '#95a5a6' : '#27ae60',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: carregando ? 'not-allowed' : 'pointer',
          fontWeight: 'bold'
        }}
      >
        {carregando ? 'Adicionando...' : 'Comprar'}
      </button>
    </div>
  );
}

export default CardLivro;