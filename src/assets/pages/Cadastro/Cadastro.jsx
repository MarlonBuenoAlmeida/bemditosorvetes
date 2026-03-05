import React, { useState } from 'react';

const FormularioCadastro = () => {
  const [nome, setNome] = useState('');
  const [senha, setSenha] = useState('');
  const [perfil, setPerfil] = useState('limitado'); // Valor inicial

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const response = await fetch('http://localhost:3001/api/cadastrar-usuario', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Opcional: Se for uma área restrita, adicione um token de autorização
          // 'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ nome, senha, perfil }),
      });

      if (response.ok) {
        alert('Usuário cadastrado com sucesso!');
        // Limpar o formulário
        setNome('');
        setSenha('');
        setPerfil('limitado');
      } else {
        const errorData = await response.json();
        alert(`Erro ao cadastrar: ${errorData.message}`);
      }
    } catch (error) {
      console.error('Erro de rede:', error);
      alert('Erro de conexão com o servidor.');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Nome:</label>
        <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} required />
      </div>
      <div>
        <label>Senha:</label>
        <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
      </div>
      <div>
        <label>Nível de Acesso:</label>
        <select value={perfil} onChange={(e) => setPerfil(e.target.value)}>
          <option value="limitado">Limitado</option>
          <option value="ilimitado">Ilimitado</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      <button type="submit">Cadastrar</button>
    </form>
  );
};

export default FormularioCadastro;