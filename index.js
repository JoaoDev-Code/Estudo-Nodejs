
const express = require("express");
const path = require("path");
const sqlite3 = require("sqlite3");

const app = express();

const db = new sqlite3.Database(
    path.join(__dirname, "Produtos.db"),
    (err) => {
        if (err) {
            console.error("Erro ao conectar:", err.message);
        } else {
            console.log("Banco de dados conectado!");
        }
    }
);

// Disponibiliza a pasta public
app.use(express.static(path.join(__dirname, "public")));

// Criação da tabela PEDIDOS
db.run(`
    CREATE TABLE IF NOT EXISTS PEDIDOS (
        ID INTEGER PRIMARY KEY AUTOINCREMENT,
        HAMBURGUER INTEGER,
        REFRIGERANTE INTEGER,
        BATATA INTEGER,
        COMBO INTEGER,
        NOME VARCHAR(100),
        PRONTO BOOLEAN,
        VALOR FLOAT,
        RETIRADO BOOLEAN
    )
`);

// Rota principal
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Salvar pedido
app.get("/save/:hamb/:refr/:bata/:comb/:nome", (req, res) => {

    var HAMB = req.params.hamb;
    var REFR= req.params.refr;
    var BATA = req.params.bata;
    var COMB = req.params.comb;
    var NOME = req.params.nome;

    db.run(`INSERT INTO PEDIDOS (HAMBURGUER, REFRIGERANTE, BATATA, COMBO, NOME, PRONTO, VALOR, RETIRADO) VALUES (${HAMB}, ${REFR}, ${BATA}, ${COMB}, ${NOME}, 'false', '00.00', 'false')`, (err) => {
    if(err)res.send(err);
    else res.send("Pedido salvo com sucesso!");

    });
});

// Inicialização do servidor
app.listen(3000, () => {
    console.log("API rodando");
});
