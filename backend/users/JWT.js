const jwt = require('jsonwebtoken');

function autorizar(perfisPermitidos) {
  return (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).send('Acesso negado. Token não fornecido.');
    }

    try {
      const decoded = jwt.verify(token, 'sua_chave_secreta');
      const { perfil } = decoded;

      if (perfisPermitidos.includes(perfil)) {
        req.usuario = decoded; // Adiciona os dados do usuário ao request
        next(); // Permite o acesso à próxima função da rota
      } else {
        res.status(403).send('Acesso negado. Permissões insuficientes.');
      }
    } catch (ex) {
      res.status(400).send('Token inválido.');
    }
  };
}