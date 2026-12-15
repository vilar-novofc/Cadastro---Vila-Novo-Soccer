// server.js - Vilar Novo FC - Servidor
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Link do seu Google Sheets já conectado
const URL_PLANILHA = "https://script.google.com/macros/s/AKfycbzy2WtRXgqb9Cw-XnKSle78Vc6ErudQ027IOJmwaWekA52-z783OT3K6mB9Ws30xBsD/exec";

// WhatsApp da coordenação
const WHATSAPP_COORDENACAO = "5521983812244";

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve os arquivos HTML que estão na mesma pasta
app.use(express.static(path.join(__dirname)));

// Rota principal -> abre o cadastro
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'cadastro-soccer.html'));
});

// Rota do Bot
app.get('/bot', (req, res) => {
  res.sendFile(path.join(__dirname, 'vn-soccer.html'));
});

// Rota de teste pra ver se o servidor tá vivo
app.get('/api/status', (req, res) => {
  res.json({
    ok: true,
    projeto: "Vilar Novo FC",
    mensagem: "Servidor VN-Soccer rodando! 🦅⚽",
    whatsapp: WHATSAPP_COORDENACAO
  });
});

// Recebe o cadastro do site e manda pra planilha
app.post('/api/cadastro', async (req, res) => {
  try {
    const dados = req.body;
    console.log("📥 Novo cadastro recebido:", dados);

    // Validação básica
    if (!dados.nome || !dados.sub || !dados.tamanho) {
      return res.status(400).json({ ok: false, erro: "Faltam campos obrigatórios: nome, sub e tamanho" });
    }

    const dadosCompletos = {
      ...dados,
      data: new Date().toLocaleString("pt-BR")
    };

    // Envia para o Google Sheets (Excel)
    try {
      await fetch(URL_PLANILHA, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dadosCompletos)
      });
      console.log("✅ Cadastro enviado para a planilha!");
    } catch (erroPlanilha) {
      console.log("⚠️ Não conseguiu mandar pra planilha, mas salvou no log:", erroPlanilha.message);
    }

    return res.json({
      ok: true,
      mensagem: `Bem-vindo ao Vilar Novo FC, ${dados.nome}! 🦅⚽`,
      dados: dadosCompletos
    });

  } catch (erro) {
    console.error("❌ Erro no cadastro:", erro);
    return res.status(500).json({ ok: false, erro: "Erro interno no servidor" });
  }
});

// Rota pra pegar infos do projeto (horários, local, etc) pro Bot usar
app.get('/api/info', (req, res) => {
  res.json({
    time: "Vilar Novo FC",
    instagram: "@projetovilarnovo",
    gratuito: true,
    local: "Campo do Japonês, Vilar Novo, Belford Roxo - RJ, CEP 26116-570",
    maps: "https://www.google.com/maps/search/?api=1&query=Campo+do+Japonês+Vilar+Novo+Belford+Roxo+RJ",
    horarios: [
      { sub: "Sub 9 e Sub 11", dias: "Terça e Quinta", hora: "17:00 às 18:00" },
      { sub: "Sub 13", dias: "Terça e Quinta", hora: "18:00 às 19:00" },
      { sub: "Sub 15 e Sub 17", dias: "Terça e Quinta", hora: "19:00 às 20:00" }
    ],
    whatsapp: WHATSAPP_COORDENACAO,
    onibus: ["450I", "451I", "7017", "TZ01", "472B"]
  });
});

app.listen(PORT, () => {
  console.log(`\n🦅⚽ Vilar Novo FC rodando!`);
  console.log(`👉 Abre no navegador: http://localhost:${PORT}`);
  console.log(`🤖 Bot: http://localhost:${PORT}/bot`);
  console.log(`📊 Status: http://localhost:${PORT}/api/status\n`);
});