const express = require("express");
const path = require("path");
const sqlite3 = require("sqlite3");

const app = express();
const db = new sqlite3.Database('Produtos.db');

app.use(express.static(path.join(__dirname, "public")));

// Preços dos produtos
const PRECO_HAMB = 20.00;
const PRECO_REFR = 6.00;
const PRECO_BATA = 12.00;
const PRECO_COMB = 35.00;

db.run(`CREATE TABLE IF NOT EXISTS PEDIDOS(
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    HAMBURGUER INTEGER,
    REFRIGERANTE INTEGER,
    BATATA INTEGER,
    COMBO INTEGER,
    NOME VARCHAR,
    PRONTO BOOLEAN,
    VALOR FLOAT,
    RETIRADO BOOLEAN
)`);

// --- ROTAS DAS TELAS ---

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get("/cozinha", (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'Pedidos.html'));
});

app.get("/finalizados", (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'Finalizados.html'));
});

app.get("/historico", (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'Historico.html'));
});

// --- ROTAS DA API (BANCO DE DADOS) ---

// 1. Salvar novo pedido
app.get("/save/:hamb/:refr/:bata/:comb/:nome", (req, res) => {
    const HAMB = Math.max(0, Number(req.params.hamb) || 0);
    const REFR = Math.max(0, Number(req.params.refr) || 0);
    const BATA = Math.max(0, Number(req.params.bata) || 0);
    const COMB = Math.max(0, Number(req.params.comb) || 0);
    const NOME = decodeURIComponent(req.params.nome).trim();

    if (HAMB + REFR + BATA + COMB === 0) {
        return res.status(400).send("Selecione pelo menos 1 item!");
    }

    const VALOR_TOTAL = (HAMB * PRECO_HAMB) + (REFR * PRECO_REFR) + (BATA * PRECO_BATA) + (COMB * PRECO_COMB);

    const sql = `
        INSERT INTO PEDIDOS
        (HAMBURGUER, REFRIGERANTE, BATATA, COMBO, NOME, PRONTO, VALOR, RETIRADO)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const valores = [HAMB, REFR, BATA, COMB, NOME, 0, VALOR_TOTAL, 0];

    db.run(sql, valores, function(err) {
        if (err) {
            res.status(500).send("Erro ao salvar: " + err.message);
        } else {
            res.send(`Pedido #${this.lastID} salvo com sucesso! Total: R$ ${VALOR_TOTAL.toFixed(2)}`);
        }
    });
});

// 2. Listar pedidos PENDENTES (Cozinha)
app.get("/pedidos", (req, res) => {
    db.all("SELECT * FROM PEDIDOS WHERE PRONTO = 0 ORDER BY ID ASC", [], (err, rows) => {
        if (err) res.status(500).send(err.message);
        else res.json(rows);
    });
});

// 3. Marcar pedido como PRONTO
app.get("/pronto/:id", (req, res) => {
    db.run("UPDATE PEDIDOS SET PRONTO = 1 WHERE ID = ?", [req.params.id], function(err) {
        if (err) res.status(500).send("Erro ao atualizar: " + err.message);
        else res.send("Pedido marcado como pronto!");
    });
});

// 4. Excluir pedido
app.get("/excluir/:id", (req, res) => {
    db.run("DELETE FROM PEDIDOS WHERE ID = ?", [req.params.id], function(err) {
        if (err) res.status(500).send("Erro ao excluir: " + err.message);
        else res.send("Pedido cancelado e excluído!");
    });
});

// 5. Listar pedidos PRONTOS para retirada
app.get("/prontos", (req, res) => {
    db.all("SELECT * FROM PEDIDOS WHERE PRONTO = 1 AND RETIRADO = 0 ORDER BY ID ASC", [], (err, rows) => {
        if (err) res.status(500).send(err.message);
        else res.json(rows);
    });
});

// 6. Marcar pedido como RETIRADO
app.get("/retirar/:id", (req, res) => {
    db.run("UPDATE PEDIDOS SET RETIRADO = 1 WHERE ID = ?", [req.params.id], function(err) {
        if (err) res.status(500).send("Erro ao atualizar: " + err.message);
        else res.send("Pedido entregue ao cliente!");
    });
});

// 7. Listar histórico de pedidos ENTREGUES
app.get("/entregues", (req, res) => {
    db.all("SELECT * FROM PEDIDOS WHERE RETIRADO = 1 ORDER BY ID DESC", [], (err, rows) => {
        if (err) res.status(500).send(err.message);
        else res.json(rows);
    });
});

app.listen(3000, () => {
    console.log("Servidor rodando em http://localhost:3000");
});
