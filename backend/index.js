const express = require("express");
//const bcrypt = require("bcrypt");
//const jwt = require("jsonwebtoken");
const SECRET_KEY = "sua_chave_secreta";
const app = express();
const cors = require("cors");
const bodyParser = require("body-parser");
const pool = require("./pool");
app.use(cors());
app.use(express.json());
app.use(bodyParser.json());



//Abertura de caixa

app.post("/api/abertura_caixa", async (req, res) => {
    const { dinheiro, total } = req.body;
    const query = `
        INSERT INTO abertura_caixa (data_abertura, dinheiro, total)
        VALUES (NOW(), ?, ?)
    `;

    try {
        await pool.query(query, [dinheiro, total]);
        
        res.status(200).send({ message: "Abertura de caixa salva com sucesso!" });
    } catch (err) {
        console.error("Erro ao salvar abertura:", err);
        return res
            .status(500)
            .send({ message: "Erro ao salvar abertura de caixa" });
    }
});


//Movimentaçao de caixa

app.get("/api/movimentacao_caixa", async (req, res) => {
    const queryVendas = `
        SELECT
            SUM(CASE WHEN pagamento = 'Crédito' THEN total ELSE 0 END) AS credito,
            SUM(CASE WHEN pagamento = 'Débito' THEN total ELSE 0 END) AS debito,
            SUM(CASE WHEN pagamento = 'Dinheiro' THEN total ELSE 0 END) AS dinheiro,
            SUM(CASE WHEN pagamento = 'Pix' THEN total ELSE 0 END) AS pix
        FROM comanda
        WHERE status = 'Pago' AND DATE(data_hj) = DATE(NOW())
    `;

    const queryAbertura = `
        SELECT dinheiro AS dinheiro_abertura 
        FROM abertura_caixa 
        WHERE DATE(data_abertura) = DATE(NOW()) 
        ORDER BY data_abertura DESC 
        LIMIT 1
    `;
    
    const queryMovimentos = `
        SELECT
            COALESCE(SUM(reforco), 0) AS total_reforco,
            COALESCE(SUM(retirada), 0) AS total_retirada
        FROM movimentacao_caixa 
        WHERE DATE(data_mov) = DATE(NOW())
    `;
    
    try {
        const [resultsVendas, resultsAbertura, resultsMovimentos] = await Promise.all([
            pool.query(queryVendas),
            pool.query(queryAbertura),
            pool.query(queryMovimentos)
        ]);
        
        const vendas = resultsVendas[0][0] || {};
        const abertura = resultsAbertura[0][0] || { dinheiro_abertura: 0 };
        const movimentos = resultsMovimentos[0][0] || { total_reforco: 0, total_retirada: 0 };

        const caixaData = {
            credito: parseFloat(vendas.credito) || 0,
            debito: parseFloat(vendas.debito) || 0,
            dinheiro: parseFloat(vendas.dinheiro) || 0, 
            pix: parseFloat(vendas.pix) || 0,
            dinheiro_abertura: parseFloat(abertura.dinheiro_abertura) || 0,
            reforco: parseFloat(movimentos.total_reforco) || 0,
            retirada: parseFloat(movimentos.total_retirada) || 0,
        };

        res.json(caixaData);
    } catch (err) {
        console.error("Erro ao buscar movimentação:", err);
        return res.status(500).send({ message: "Erro ao buscar movimentação de caixa" });
    }
});

app.post("/api/movimentacao_caixa", async (req, res) => {
    const safeNum = (value) => (value === '' || value === undefined || value === null ? 0 : parseFloat(value));
    const safeString = (value) => (value === undefined || value === null ? '' : String(value));

    const {credito, debito, dinheiro, pix, reforco, desc_reforco, retirada, desc_retirada, total } = req.body;

    const params = [
        safeNum(credito), 
        safeNum(debito), 
        safeNum(dinheiro), 
        safeNum(pix), 
        safeNum(reforco), 
        safeString(desc_reforco), 
        safeNum(retirada), 
        safeString(desc_retirada),
        safeNum(total)
    ];

    const query = `
        INSERT INTO movimentacao_caixa (credito, debito, dinheiro, pix, reforco, desc_reforco, retirada, desc_retirada, total)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    try {
        await pool.query(query, params);
        
        res.status(200).send({ message: "Movimentação de caixa salva com sucesso!" });
    } catch (err) {
        console.error("Erro ao salvar movimentação:", err);
        return res
            .status(500)
            .send({ message: "Erro ao salvar movimentação de caixa" });
    }
});

// Fechamento de caixa

app.get("/api/fechamento_caixa", async (req, res) => {
    const queryVendas = `
        SELECT
            SUM(CASE WHEN pagamento = 'Crédito' THEN total ELSE 0 END) AS credito,
            SUM(CASE WHEN pagamento = 'Débito' THEN total ELSE 0 END) AS debito,
            SUM(CASE WHEN pagamento = 'Dinheiro' THEN total ELSE 0 END) AS dinheiro,
            SUM(CASE WHEN pagamento = 'Pix' THEN total ELSE 0 END) AS pix
        FROM comanda
        WHERE status = 'Pago' AND DATE(data_hj) = DATE(NOW())
    `;

    const queryAbertura = `
        SELECT dinheiro AS dinheiro_abertura 
        FROM abertura_caixa 
        WHERE DATE(data_abertura) = DATE(NOW()) 
        ORDER BY data_abertura DESC 
        LIMIT 1
    `;
    
    const queryMovimentos = `
        SELECT
            COALESCE(SUM(reforco), 0) AS total_reforco,
            COALESCE(SUM(retirada), 0) AS total_retirada
        FROM movimentacao_caixa 
        WHERE DATE(data_mov) = DATE(NOW())
    `;

    try {
        const [resultsVendas, resultsAbertura, resultsMovimentos] = await Promise.all([
            pool.query(queryVendas),
            pool.query(queryAbertura),
            pool.query(queryMovimentos)
        ]);

        const vendas = resultsVendas[0][0] || {};
        const abertura = resultsAbertura[0][0] || { dinheiro_abertura: 0 };
        const movimentos = resultsMovimentos[0][0] || { total_reforco: 0, total_retirada: 0 };

        const caixaData = {
            credito: parseFloat(vendas.credito) || 0,
            debito: parseFloat(vendas.debito) || 0,
            dinheiro: parseFloat(vendas.dinheiro) || 0, 
            pix: parseFloat(vendas.pix) || 0,
            dinheiro_abertura: parseFloat(abertura.dinheiro_abertura) || 0,
            reforco: parseFloat(movimentos.total_reforco) || 0, 
            retirada: parseFloat(movimentos.total_retirada) || 0,
        };

        res.json(caixaData);
    } catch (err) {
        console.error("Erro ao buscar fechamento:", err);
        return res.status(500).send({ message: "Erro ao buscar dados de fechamento de caixa" });
    }
});


// Relatorio de caixa

app.get("/api/relatorio_movimentacao", async (req, res) => {
    const { dataInicio, dataFim } = req.query;
    const inicio = dataInicio;
    const fim = dataFim;

    const query = `
        SELECT 
            data_hj AS data_registro,
            'Vendas do Dia' AS tipo_registro,
            'Comanda' AS descricao,
            CASE WHEN pagamento = 'Crédito' THEN total ELSE 0 END AS credito,
            CASE WHEN pagamento = 'Débito' THEN total ELSE 0 END AS debito,
            CASE WHEN pagamento = 'Dinheiro' THEN total ELSE 0 END AS dinheiro,
            CASE WHEN pagamento = 'Pix' THEN total ELSE 0 END AS pix,
            0 AS abertura,          
            0 AS reforco,
            '' AS desc_reforco,
            0 AS retirada,
            '' AS desc_retirada,
            total AS total_movimentado
        FROM comanda 
        WHERE status = 'Pago' AND DATE(data_hj) BETWEEN ? AND ?

        UNION ALL 
        
        SELECT 
            data_mov AS data_registro,
            CASE 
                WHEN reforco > 0 THEN 'Reforco'
                WHEN retirada > 0 THEN 'Retirada'
                ELSE 'Outro' 
            END AS tipo_registro, 
            CASE
                WHEN reforco > 0 THEN 'Reforço de Caixa'
                WHEN retirada > 0 THEN 'Retirada de Caixa'
                ELSE ''
            END AS descricao,
            0 AS credito,
            0 AS debito,
            0 AS dinheiro,
            0 AS pix,
            0 AS abertura,
            reforco,
            desc_reforco,
            retirada,
            desc_retirada,
            (reforco - retirada) AS total_movimentado
        FROM movimentacao_caixa 
        WHERE DATE(data_mov) BETWEEN ? AND ?

        UNION ALL 
        
        SELECT 
            data_abertura AS data_registro,
            'Abertura' AS tipo_registro,
            'Abertura de Caixa' AS descricao,
            0 AS credito,
            0 AS debito,
            0 AS dinheiro,
            0 AS pix,
            dinheiro AS abertura,       
            0 AS reforco,
            '' AS desc_reforco,
            0 AS retirada,
            '' AS desc_retirada,
            dinheiro AS total_movimentado
        FROM abertura_caixa 
        WHERE DATE(data_abertura) BETWEEN ? AND ?

        ORDER BY data_registro DESC
    `;
    
    try {
        const [results] = await pool.query(query, [inicio, fim, inicio, fim, inicio, fim]);
        
        const dadosFormatados = results.map(mov => ({
            ...mov,
            total: mov.total_movimentado, 
            data_formatada: new Date(mov.data_registro).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
        }));
        
        res.json(dadosFormatados);
    } catch (err) {
        console.error("Erro ao buscar relatório:", err);
        return res.status(500).send({ error: "Erro interno no servidor ao gerar relatório.", details: err.sqlMessage });
    }
});

//Estoque

const handleEstoqueQuery = async (req, res, tipo) => {
    const sql = "SELECT * FROM estoque WHERE tipo = ?";
    try {
        const [result] = await pool.query(sql, [tipo]);
        res.json(result);
    } catch (err) {
        console.error(`Erro ao buscar ${tipo}:`, err);
        res.status(500).json({ error: "Erro interno no servidor." });
    }
};

app.get("/api/bolas", (req, res) => handleEstoqueQuery(req, res, 'bolas'));
app.get("/api/picoles", (req, res) => handleEstoqueQuery(req, res, 'picoles'));
app.get("/api/sobremesas", (req, res) => handleEstoqueQuery(req, res, 'sobremesas'));
app.get("/api/potes", (req, res) => handleEstoqueQuery(req, res, 'potes'));
app.get("/api/bebidas", (req, res) => handleEstoqueQuery(req, res, 'bebidas'));
app.get("/api/acrescimo", (req, res) => handleEstoqueQuery(req, res, 'acrescimo'));

app.get("/api/estoque", async (req, res) => {
    const sql = "SELECT id, tipo, nome, quantidade, preco FROM estoque ORDER BY tipo, nome"; 

    try {
        const [results] = await pool.query(sql);
        res.json(results);
    } catch (err) {
        console.error("Erro ao buscar itens do estoque:", err);
        return res.status(500).json({ error: "Erro interno no servidor." });
    }
});

app.post("/api/estoque", async (req, res) => {
    const { tipo, nome, quantidade, preco } = req.body;
    
    if (!tipo || !nome || preco === undefined) {
        return res.status(400).json({ message: "Tipo, nome, quantidade e preço são obrigatórios." });
    }

    const quantidadeFinal = quantidade || 0;

    const sql = "INSERT INTO estoque (tipo, nome, quantidade, preco) VALUES (?, ?, ?, ?)";

    try {
        const [result] = await pool.query(sql, [tipo, nome, quantidadeFinal, preco]);
        
        res.status(201).json({ 
            id: result.insertId, 
            message: "Produto adicionado ao estoque com sucesso." 
        });
    } catch (err) {
        console.error("Erro ao inserir produto no estoque:", err);
        return res.status(500).json({ error: "Erro interno no servidor ao inserir produto." });
    }
});

app.put("/api/estoque/:id", async (req, res) => {
    const productId = req.params.id;
    const { tipo, nome, quantidade, preco } = req.body;
    
    if (!tipo && !nome && preco === undefined) {
        return res.status(400).json({ message: "Pelo menos um campo (tipo, nome, quantidade ou preco) deve ser fornecido para atualização." });
    }

    let sqlParts = [];
    let values = [];

    if (tipo !== undefined) {
        sqlParts.push("tipo = ?");
        values.push(tipo);
    }
    if (nome !== undefined) {
        sqlParts.push("nome = ?");
        values.push(nome);
    }
    if (quantidade !== undefined) {
        sqlParts.push("quantidade = ?");
        values.push(quantidade);
    }
    if (preco !== undefined) {
        sqlParts.push("preco = ?");
        values.push(preco);
    }

    values.push(productId);
    
    const sql = `UPDATE estoque SET ${sqlParts.join(", ")} WHERE id = ?`;

    try {
        const [result] = await pool.query(sql, values);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Produto não encontrado ou nenhum dado alterado." });
        }

        res.status(200).json({ message: "Produto atualizado com sucesso." });
    } catch (err) {
        console.error("Erro ao atualizar produto no estoque:", err);
        return res.status(500).json({ error: "Erro interno no servidor ao atualizar produto." });
    }
});

app.delete("/api/estoque/:id", async (req, res) => {
    const productId = req.params.id;
    const sql = "DELETE FROM estoque WHERE id = ?";

    try {
        const [result] = await pool.query(sql, [productId]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Produto não encontrado." });
        }

        res.status(200).json({ message: "Produto excluído com sucesso." });
    } catch (err) {
        console.error("Erro ao excluir produto do estoque:", err);
        return res.status(500).json({ error: "Erro interno no servidor ao excluir produto." });
    }
});

//Comanda

app.get("/api/comandas", async (req, res) => {
    const dataFiltro = req.query.data;

    let sql = "SELECT * FROM comanda WHERE 1=1";

    const params = [];

    if (!dataFiltro || dataFiltro === 'undefined') {
        sql += " AND DATE(data_hj) = DATE(NOW())";
    } else {
        sql += " AND DATE(data_hj) = ?"; 
        params.push(dataFiltro);
    }
    sql += " ORDER BY status DESC, data_hj DESC"; 

    try {
        const [result] = await pool.query(sql, params); 
        res.json(result);
    } catch (err) {
        console.error("Erro ao buscar comandas:", err);
        console.error("SQL executada:", sql); 
        return res.status(500).json({ error: "Erro interno no servidor." });
    }
});

app.post("/api/comanda", async (req, res) => {
     const { form, pedidos } = req.body;

     const [nome_comanda,fone, n_comanda, pagamento, status, total] = [
         form.nome_comanda,
         form.fone,
         form.n_comanda,
         form.pagamento,
         form.status,
         form.total,
     ];

     try {
        const checkQuery = `
        SELECT id FROM comanda 
        WHERE n_comanda = ? 
        AND status = 'Não efetuado'
        AND DATE(data_hj) = DATE(NOW())
        `;
         const [existingComanda] = await pool.query(checkQuery, [n_comanda]);

         if (existingComanda.length > 0) {
            return res.status(409).json({ 
             message: `A Comanda ${n_comanda} já está aberta e não foi paga hoje.` 
             });
            }
           } catch (error) {
                  console.error("Erro na checagem de duplicidade:", error);
                  return res.status(500).json({ error: "Erro interno ao verificar a comanda." });
           }
  
           const connection = await pool.getConnection();

           try {
                  await connection.beginTransaction();

                  const [resultComanda] = await connection.execute(
                       `INSERT INTO comanda (nome_comanda,fone , n_comanda, pagamento, status, total)
                                              VALUES (?, ?, ?, ?, ?, ?)`,
                       [nome_comanda,fone, n_comanda, pagamento, status, total]
                  );

                  const comandaId = resultComanda.insertId;

                  const pedidosValuesFinal = pedidos.map((pedido) => {
                       const toIdOrNull = (value) => (value === "" ? null : value);
                       return [
                          pedido.nome_comanda_ind,
                          toIdOrNull(pedido.qtd_bolas),
                          toIdOrNull(pedido.sobremesas),
                          toIdOrNull(pedido.picoles),
                          toIdOrNull(pedido.potes),
                          toIdOrNull(pedido.bebidas),
                          toIdOrNull(pedido.acrescimo1),
                          toIdOrNull(pedido.acrescimo2),
                          toIdOrNull(pedido.acrescimo3),
                       ];
                  });

                  if (pedidosValuesFinal.length > 0) {
                       const bulkInsertData = pedidosValuesFinal.map((pedidoArr) => [
                          comandaId,
                          ...pedidoArr,
                       ]);

                       const sqlPedidos = `
                        INSERT INTO comanda_individual
                        (comanda_id, nome_comanda_ind, qtd_bolas, sobremesas, picoles, potes, bebidas, acrescimo1, acrescimo2, acrescimo3)
                        VALUES ?
                        `;

                       await connection.query(sqlPedidos, [bulkInsertData]);

                    const estoqueUpdates = [];
                    const camposDeEstoque = ['picoles', 'potes', 'bebidas']; 

                    for (const pedido of pedidos) {
                      for (const field of camposDeEstoque) { 
                               const idProduto = pedido[field];
                            
                               if (idProduto && idProduto !== "") {
                                   const updateSql = `UPDATE estoque SET quantidade = quantidade - 1 WHERE id = ?`;
                                   estoqueUpdates.push(connection.execute(updateSql, [idProduto]));
                               }
                      }
                    }
                    
                    await Promise.all(estoqueUpdates);
                  }

                  await connection.commit();
                  connection.release();

                  return res.status(201).json({
                       message: "Comanda, pedidos e estoque salvos com sucesso!",
                       comandaId: comandaId,
                  });
           } catch (error) {
                  await connection.rollback();
                  connection.release();

                  console.error("Erro na transação de salvar comanda/estoque:", error);
                  return res.status(500).json({ error: "Erro interno ao salvar a comanda e atualizar estoque." });
           }
});

app.put("/api/comanda/:id", async (req, res) => {
    const { id } = req.params;
    const { pagamento, status } = req.body;
    const sql = "UPDATE comanda SET pagamento = ?, status = ? WHERE id = ?";
    try {
        await pool.query(sql, [pagamento, status, id]);
        res.json({ message: "Comanda atualizada com sucesso" });
    } catch (err) {
        console.error("Erro ao atualizar comanda:", err);
        return res.status(500).json({ error: "Erro ao atualizar comanda" });
    }
});

app.delete("/api/comandas/:id", async (req, res) => {
    const { id } = req.params;
    const sql = "DELETE FROM comanda WHERE id = ?";
    try {
        await pool.query(sql, [id]);
        res.json({ message: "Comanda excluída com sucesso" });
    } catch (err) {
        console.error("Erro ao deletar comanda:", err);
        res.status(500).json({ error: "Erro ao excluir comanda" });
    }
});

//Comanda individual

app.get("/api/comanda_individual/:id", async (req, res) => {
    const comandaId = req.params.id;
    const sql = "SELECT * FROM comanda_individual WHERE comanda_id = ?";

    try {
        const [result] = await pool.query(sql, [comandaId]);
        res.json(result);
    } catch (err) {
        console.error("Erro ao buscar itens individuais:", err);
        return res.status(500).json({ error: "Erro interno no servidor." });
    }
});

app.put("/api/comanda_individual/update_all/:comandaId", async (req, res) => {
  const comandaId = req.params.comandaId;
  const { itensExistentes, itensNovos, novoTotal } = req.body;

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    for (const item of itensExistentes) {
      const updateItemSql = `
                UPDATE comanda_individual 
                SET nome_comanda_ind = ?, qtd_bolas = ?, sobremesas = ?, picoles = ?, potes = ?, bebidas = ?, acrescimo1 = ?, preco = ? 
                WHERE id = ?
            `;
      await connection.query(updateItemSql, [
        item.nome_comanda_ind,
        item.qtd_bolas || null,
        item.sobremesas || null,
        item.picoles || null,
        item.potes || null,
        item.bebidas || null,
        item.acrescimo1 || null,
        item.preco || null,
        item.id || null,
      ]);
    }

    if (itensNovos && itensNovos.length > 0) {
      const insertValues = itensNovos.map((item) => [
        comandaId,
        item.nome_comanda_ind,
        item.qtd_bolas || null,
        item.sobremesas || null,
        item.picoles || null,
        item.potes || null,
        item.bebidas || null,
        item.acrescimo1 || null,
        item.preco,
      ]);

      const insertItemSql = `
                INSERT INTO comanda_individual 
                (comanda_id, nome_comanda_ind, qtd_bolas, sobremesas, picoles, potes, bebidas, acrescimo1, preco) 
                VALUES ?
            `;
      await connection.query(insertItemSql, [insertValues]);
    }

    const updateTotalSql = `
            UPDATE comanda 
            SET total = ? 
            WHERE id = ?
        `;
    await connection.query(updateTotalSql, [novoTotal, comandaId]);

    await connection.commit();
    res
      .status(200)
      .send({ message: "Comanda detalhada e total atualizados com sucesso." });
  } catch (error) {
    await connection.rollback();
    console.error("Erro na transação de atualização de comanda:", error);
    res.status(500).send({ message: "Erro ao atualizar comanda." });
  } finally {
    connection.release();
  }
});

//Comandas disponiveis

app.get("/api/comandas-ativas", async (req, res) => {
    try {
        const [comandasAtivas] = await pool.query(
            "SELECT n_comanda FROM comanda WHERE status = 'Não efetuado'"
        );
        const numerosAtivos = comandasAtivas.map(c => c.n_comanda);
        res.json(numerosAtivos);
    } catch (error) {
        console.error("Erro ao buscar comandas ativas:", error);
        res.status(500).json({ error: "Erro ao buscar comandas ativas" });
    }
});


//Login
//app.post("/api/cadastrar-usuario", async (req, res) => {
//  const { nome, senha, perfil } = req.body;
//
//  try {
//    // 1. Criptografar a senha antes de salvar
//    const hashedPassword = await bcrypt.hash(senha, 10);

// 2. Inserir o usuário na tabela 'usuarios'
//    db.query(
//      "INSERT INTO usuarios (nome, senha) VALUES (?, ?)",
//      [nome, hashedPassword],
//      (err, result) => {
//        if (err) {
//          console.error("Erro ao inserir usuário:", err);
//          return res
//            .status(500)
//            .json({ message: "Erro ao cadastrar usuário." });
//        }

//        const userId = result.insertId;

// 3. Encontrar o ID do perfil com base no nome
//        db.query(
//          "SELECT id FROM perfis WHERE nome = ?",
//          [perfil],
//          (err, profileResult) => {
//            if (err || profileResult.length === 0) {
//              console.error("Perfil não encontrado:", err);
//              return res.status(400).json({ message: "Perfil inválido." });
//            }
//            const perfilId = profileResult[0].id;

// 4. Inserir a relação na tabela 'usuario_perfil'
//            db.query(
//              "INSERT INTO usuario_perfil (usuario_id, perfil_id) VALUES (?, ?)",
//              [userId, perfilId],
//              (err) => {
//                if (err) {
//                  console.error("Erro ao atribuir perfil:", err);
//                  return res
//                    .status(500)
//                    .json({ message: "Erro ao atribuir perfil." });
//                }
//                res
//                  .status(201)
//                  .json({ message: "Usuário cadastrado com sucesso." });
//              }
//            );
//          }
//        );
//      }
//    );
//  } catch (error) {
//    console.error(error);
//    res.status(500).json({ message: "Erro no servidor." });
//  }
//});

//app.post("/api/login", (req, res) => {
//  const { nome, senha } = req.body;

// Consulta o usuário pelo nome
//  const query =
//    "SELECT u.*, p.nome as perfil FROM usuarios u JOIN usuario_perfil up ON u.id = up.usuario_id JOIN perfis p ON up.perfil_id = p.id WHERE u.nome = ?";
//  db.query(query, [nome], async (err, results) => {
//    if (err) {
//      console.error("Erro no banco de dados:", err);
//      return res.status(500).json({ message: "Erro no servidor." });
//    }

// Se o usuário não for encontrado ou a senha não coincidir
//    if (results.length === 0) {
//      return res.status(401).json({ message: "Credenciais inválidas." });
//    }

//    const usuario = results[0];
//    const senhaValida = await bcrypt.compare(senha, usuario.senha);

//    if (!senhaValida) {
//      return res.status(401).json({ message: "Credenciais inválidas." });
//    }

// Se a senha for válida, gera o token JWT com o perfil
//    const token = jwt.sign(
//      { id: usuario.id, perfil: usuario.perfil },
//      SECRET_KEY,
//      {
//        expiresIn: "1h",  Token expira em 1 hora
//      }
//    );

// Retorna o token e o perfil para o frontend
//    res.json({ token, perfil: usuario.perfil });
//  });
//});

//Login



const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
