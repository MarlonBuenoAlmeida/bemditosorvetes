// src/pages/LoginPage.js
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext'; // Ajuste o caminho conforme sua estrutura

const LoginPage = () => {
  const [nome, setNome] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState(null); // Para exibir mensagens de erro
  const { login } = useContext(AuthContext); // Pega a função de login do contexto
  const navigate = useNavigate(); // Hook para navegação

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null); // Limpa erros anteriores

    try {
      const response = await fetch('http://localhost:3001/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nome, senha }),
      });

      if (response.ok) {
        const data = await response.json();
        // O backend deve retornar um objeto com token e perfil
        const { token, perfil } = data; 
        login(token, perfil); // Chama a função de login do contexto
        navigate('/dashboard'); // Redireciona para o dashboard após o login
      } else {
        // Lida com erros do servidor (ex: credenciais inválidas)
        const errorData = await response.json();
        setError(errorData.message || 'Erro ao fazer login.');
      }
    } catch (err) {
      // Lida com erros de rede
      console.error('Erro de conexão:', err);
      setError('Não foi possível conectar ao servidor.');
    }
  };

  return (
    <div>
      <h1>Login</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Nome:</label>
          <input
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Senha:</label>
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
          />
        </div>
        <button type="submit">Entrar</button>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
};

export default LoginPage;
