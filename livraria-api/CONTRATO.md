# Contrato Oficial de API — Livraria XYZ

| # | Rota | Método | Body enviado | Resposta de Sucesso | Possíveis Erros |
|---|---|---|---|---|---|
| **1** | `/livros` | `GET` | *(nenhum)* | `200` `[{id, titulo, autor, preco}]` | — |
| **2** | `/livros?autor=x` | `GET` | *(nenhum)* | `200` `[{filtrados}]` (ou `[]`) | — |
| **3** | `/livros/:id` | `GET` | *(nenhum)* | `200` `{id, titulo, autor, preco}` | `404` `{erro}` se não achar |
| **4** | `/carrinho` | `GET` | *(nenhum)* | `200` `{itens: [{livroId, titulo, preco, quantidade, subtotal}], totalGeral}` | — |
| **5** | `/carrinho` | `POST` | `{"livroId": "...", "quantidade": 1}` | `201` `{mensagem, carrinho}` | `400` `{erro}` se faltar campo, id inválido ou quant <= 0 |
| **6** | `/carrinho/:id` | `DELETE` | *(nenhum)* | `200` `{mensagem, carrinho}` | `404` `{erro}` se não estiver no carrinho |
| **7** | `/checkout` | `POST` | *(nenhum)* | `200` `{mensagem, pedido: {id, total, itens}}` | `400` `{erro}` se carrinho estiver vazio |
| **8** | *(qualquer outra)* | `*` | *(qualquer)* | — | `404` `{erro: "Rota não encontrada"}` |
