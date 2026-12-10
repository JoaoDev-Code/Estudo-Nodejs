const express = require("express");
const path = require("path");
const sqlite3 = require("sqlite3");

const app = express();

const db = new sqlite3.Database('Produtos.db');

// Trecho onde disponibiliza uma pasta chamada public
app.use(express.static(path.join(__dirname, "public")))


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


)`)


app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});



app.get("/save/:hamb/:refr/:bata/:comb/:nome", (req, res) => {

    const HAMB = Number(req.params.hamb);
    const REFR = Number(req.params.refr);
    const BATA = Number(req.params.bata);
    const COMB = Number(req.params.comb);
    const NOME = req.params.nome;

    const sql = `
        INSERT INTO PEDIDOS
        (HAMBURGUER, REFRIGERANTE, BATATA, COMBO, NOME, PRONTO, VALOR, RETIRADO)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const valores = [HAMB, REFR, BATA, COMB, NOME, 0, 0.00, 0];

    db.run(sql, valores, function(err) {

        if (err) {
            res.status(500).send("Erro ao salvar: " + err.message);
        } else {
            res.send("Pedido salvo com sucesso! ID: " + this.lastID);
        }

    });

});

app.get("/pedidos", (req, res) => {
    db.all("SELECT * FROM PEDIDOS", [], (err, rows) => {
        if (err) {
            res.status(500).send(err.message);
        }else {
            res.json(rows); 

       }
   });
})

app.listen(3000, console.log("Api rodando!"));