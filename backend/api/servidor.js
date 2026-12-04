const {status500, status200, status404, status400, status201, express, app, port} = require('./constante');
const conexao = require('./banco');
const cors = require('cors');
const crypto = require('crypto');

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'sca2026';
const adminTokens = new Set();

function extrairToken(req) {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
        return null;
    }
    return authHeader.slice(7).trim();
}

function autenticarAdmin(req, res, next) {
    const token = extrairToken(req);
    if (!token || !adminTokens.has(token)) {
        return res.status(401).json({ mensagem: 'Acesso não autorizado.' });
    }
    req.adminToken = token;
    next();
}

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    next();
});

app.get('/', (req, res) => {
    return res.status(200).send({message: status200});
});

app.get("/usuarios", (req, res) => {
    const sql = "SELECT * FROM usuarios";
    conexao.query(sql, (erro, resultados) => {
        if (erro) {
            return res.status(500).send({message: status500});
        }
        else {
            return res.status(200).send(resultados);
        }
    });
});

app.get("/usuarios/:id", (req, res)=>{
const id = Number(req.params.id);
const sql = "SELECT * FROM usuarios WHERE id_usuario = ?"
    conexao.query(sql, [id], (erro, resultado)=>{
        if(erro){
            return res.status(500).json({mensagem: status500});
        }
        if (resultado.length === 0) {
            return res.status(404).json({mensagem: status404});
        }
        return res.status(200).json(resultado[0])
    });
});

app.get("/novosUsuarios/:id", (req, res)=>{
const id = Number(req.params.id);
const sql = `SELECT * FROM usuarios WHERE id_usuario = ${id}`
    conexao.query(sql, (erro, resultado)=>{
        if(erro){
            return res.status(500).json({mensagem: status500});
        }
        if (resultado.length === 0) {
            return res.status(404).json({mensagem: status404});
        }
        return res.status(200).json(resultado[0])
    });
});

app.get("/categorias", (req, res) => {
    const sql = "SELECT * FROM categorias";
    conexao.query(sql, (erro, resultados) => {
        if (erro) {
            return res.status(500).send({message: status500});
        }
        else {
            return res.status(200).send(resultados);
        }
    });
});
app.get("/categorias/:id", (req, res)=>{
const id = Number(req.params.id);
const sql = "SELECT * FROM categorias WHERE id_categoria = ?"
    conexao.query(sql, [id], (erro, resultado)=>{
        if(erro){
            return res.status(500).json({mensagem: status500});
        }
        if (resultado.length === 0) {
            return res.status(404).json({mensagem: status404});
        }
        return res.status(200).json(resultado[0])
    });
});
app.get("/produtos", (req, res) => {
    const sql = "SELECT * FROM produtos";
    conexao.query(sql, (erro, resultados) => {
        if (erro) {
            return res.status(500).send({message: status500});
        }
        else {
            return res.status(200).send(resultados);
        }
    });
});

app.post("/admin/login", (req, res) => {
    const { senha } = req.body || {};
    if (!senha || senha !== ADMIN_PASSWORD) {
        return res.status(401).json({ mensagem: 'Senha incorreta.' });
    }
    const token = crypto.randomBytes(24).toString('hex');
    adminTokens.add(token);
    return res.status(200).json({ token });
});

app.get("/admin/verify", autenticarAdmin, (req, res) => {
    return res.status(200).json({ autenticado: true });
});

app.post("/admin/logout", (req, res) => {
    const token = extrairToken(req);
    if (token) {
        adminTokens.delete(token);
    }
    return res.status(200).json({ mensagem: status200 });
});

app.listen(port, () => {
    console.log("Servidor rodando na porta: " + port);
});