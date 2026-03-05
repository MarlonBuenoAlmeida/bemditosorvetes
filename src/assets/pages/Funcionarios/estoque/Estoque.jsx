import { useEffect, useState } from "react";
import axios from 'axios';
import { FaRegEdit, FaRegSave, FaPlus, FaTrashAlt } from "react-icons/fa";


import Head from "../Head";
import Titulo from "../Titulo";
import './Estoque.css'

const API_URL = "http://localhost:3001/api/estoque";

export default function Estoque() {

    const [estoque, setEstoque] = useState([]);
    const [form, setForm] = useState({ tipo: '', nome: '',  quantidade: '', preco: '' }); 
    const [editingItem, setEditingItem] = useState(null); 
    const [message, setMessage] = useState('');
    const [filtroTipo, setFiltroTipo] = useState('');
    
    const TIPOS_COM_CONTROLE = ["Potes", "Picoles", "Bebidas"];

    const productTypes = [
        "Bolas", "Potes", "Picoles", "Sobremesas", "Bebidas", "Acrescimo"
    ];

    const handleFiltroChange = (e) => {
        setFiltroTipo(e.target.value);
    };

    const estoqueFiltrado = estoque.filter(item => {
        if (!filtroTipo || filtroTipo === "") {
            return true; 
        }
        
        return item.tipo === filtroTipo; 
    });

    useEffect(() => {
        fetchEstoque();
    }, []);

    const showAlert = (msg) => {
        setMessage(msg);
        setTimeout(() => setMessage(''), 5000);
    };

    const fetchEstoque = async () => {
        try {
            const response = await axios.get(API_URL);
            setEstoque(response.data);
        } catch (error) {
            console.error("Erro ao buscar estoque:", error);
            showAlert("Erro ao carregar o estoque.");
        }
    };

    const capitalizeText = (value) => {
        if (!value) return value;
        return value.charAt(0).toUpperCase() + value.slice(1);
    };

    const handleFormChange = (e) => {
        const { name, value } = e.target;
        
        let newValue = value;
        if (name === 'nome') {
            newValue = capitalizeText(value);
        }

        setForm(prev => ({
            ...prev,
            [name]: newValue
        }));
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        
        const quantidadeNecessaria = TIPOS_COM_CONTROLE.includes(form.tipo);

        if (!form.tipo || !form.nome || !form.preco) {
            showAlert("Erro: Preencha Tipo, Nome e Preço.");
            return;
        }
        
        if (quantidadeNecessaria && (form.quantidade === '' || isNaN(parseInt(form.quantidade)))) {
            showAlert("Erro: Preencha uma Quantidade válida para este tipo de produto.");
            return;
        }
        
        const quantidadeParaEnviar = quantidadeNecessaria ? parseInt(form.quantidade) : 0;

        try {
            await axios.post(API_URL, {
                tipo: form.tipo,
                nome: form.nome,
                quantidade: quantidadeParaEnviar, 
                preco: parseFloat(form.preco)
            });
            showAlert(`Produto criado com sucesso!`);
            setForm({ tipo: '', nome: '', quantidade: '', preco: '' }); 
            fetchEstoque(); 
        } catch (error) {
            console.error("Erro ao criar produto:", error);
            showAlert(" Erro ao criar produto.");
        }
    };

    const handleEditClick = (item) => {
        setEditingItem({ ...item }); 
    };

    const handleEditingChange = (e) => {
        const { name, value } = e.target;
        
        let newValue = value;
        if (name === 'nome') {
            newValue = capitalizeText(value);
        }

        setEditingItem(prev => ({
            ...prev,
            [name]: newValue 
        }));
    };

    const handleSaveEdit = async () => {
        if (!editingItem) return;

        try {
            await axios.put(`${API_URL}/${editingItem.id}`, {
                tipo: editingItem.tipo,
                nome: editingItem.nome,
                quantidade: editingItem.quantidade,
                preco: parseFloat(editingItem.preco)
            });
            showAlert(`Produto ID ${editingItem.id} atualizado com sucesso!`);
            setEditingItem(null); 
            fetchEstoque(); 
        } catch (error) {
            console.error("Erro ao salvar edição:", error);
            showAlert("Erro ao atualizar produto.");
        }
    };

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(`Tem certeza que deseja DELETAR o produto ID ${id}?`);
        if (!confirmDelete) return;

        try {
            await axios.delete(`${API_URL}/${id}`);
            showAlert(`Produto ID ${id} deletado com sucesso!`);
            fetchEstoque(); 
        } catch (error) {
            console.error("Erro ao deletar produto:", error);
            showAlert("Erro ao deletar produto.");
        }
    };
  return (
    <div>
      <div>
        <div>
          <Titulo />
        </div>
        <div className="container-massas">
          <Head />
        </div>
      </div>
      <div className="container-estoque-toda" style={{ padding: '20px' }}>
        <div>
            <h2>Gestão do Estoque</h2>
        </div>
            <div className="salvo-sucesso">{message}</div>
            {/*Cadastro*/}
            <form onSubmit={handleCreate} style={{ marginBottom: '30px', padding: '15px', border: '1px solid #ddd', borderRadius: '5px', backgroundColor:'rgb(74, 193, 90, 0.78)'  }}>
                <h3>Adicionar produto no estoque</h3>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end', }}>
                    <label>
                        Tipo:
                        <select name="tipo" value={form.tipo} onChange={handleFormChange} required style={{ padding: '8px' }}>
                            <option value="">Selecione</option>
                            {productTypes.map(type => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Nome:
                        <input type="text" name="nome" value={form.nome} onChange={handleFormChange} required style={{ padding: '8px' }} />
                    </label>
                    {TIPOS_COM_CONTROLE.includes(form.tipo) && (
                    <label>
                        Quantidade:
                        <input 
                            type="number" 
                            name="quantidade" 
                            value={form.quantidade} 
                            onChange={handleFormChange} 
                            required 
                            min="0" 
                            style={{ width: '100px', padding: '8px' }} 
                        />
                    </label>
                    )}
                    <label>
                        Preço:
                        <input type="number" name="preco" value={form.preco} onChange={handleFormChange} required step="0.01" style={{ width: '100px', padding: '8px' }} />
                    </label>
                    <button type="submit" style={{ padding: '10px 15px', backgroundColor: '#4CAF50', color: 'white', border: 'none', cursor: 'pointer' }}>
                        <FaPlus /> Adicionar
                    </button>
                </div>
            </form>
            <hr/>
            <div className="container-select-filtro">
                    <label>
                        Filtrar por Tipo:
                        <select 
                            value={filtroTipo} 
                            onChange={handleFiltroChange} 
                            style={{ padding: '8px', marginLeft: '10px' }}> 
                            <option value=""> --- Mostrar Todos --- </option>
                            {productTypes.map(type => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>
                    </label>
            </div>
            <h3>Estoque Atual</h3>
            {/*EDIT estoque*/}
            <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor:'azure' }}>
                <thead>
                    <tr style={{ backgroundColor: '#f2f2f2' }}>
                        <th style={tableHeaderStyle}>Tipo</th>
                        <th style={tableHeaderStyle}>Nome</th>
                        <th style={tableHeaderStyle}>Quantidade</th>
                        <th style={tableHeaderStyle}>Preço (R$)</th>
                        <th style={tableHeaderStyle}>Ações</th>
                    </tr>
                </thead>
                <tbody>
                    {estoqueFiltrado.map((item) => (
                        <tr key={item.id} style={{ borderBottom: '1px solid #eee' }}>
                            
                            <td style={tableCellStyle}>
                                {editingItem && editingItem.id === item.id ? (
                                    <select name="tipo" value={editingItem.tipo} onChange={handleEditingChange} style={inputStyle}>
                                        {productTypes.map(type => (
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </select>
                                ) : (
                                    item.tipo
                                )}
                            </td>

                            <td style={tableCellStyle}>
                                {editingItem && editingItem.id === item.id ? (
                                    <input type="text" name="nome" value={editingItem.nome} onChange={handleEditingChange} style={inputStyle} />
                                ) : (
                                    item.nome
                                )}
                            </td>

                            <td style={tableCellStyle}>
                                {editingItem && editingItem.id === item.id && TIPOS_COM_CONTROLE.includes(item.tipo) ? (
                                    <input 
                                        type="number" 
                                        name="quantidade" 
                                        value={editingItem.quantidade} 
                                        onChange={handleEditingChange} 
                                        style={inputStyle} 
                                        min="0" 
                                    />
                                ) : (
                                    TIPOS_COM_CONTROLE.includes(item.tipo) ? (
                                        item.quantidade
                                    ) : (
                                        '—' 
                                    )
                                )}
                            </td>
                            
                            <td style={tableCellStyle}>
                                {editingItem && editingItem.id === item.id ? (
                                    <input type="number" name="preco" value={editingItem.preco} onChange={handleEditingChange} step="0.01" style={inputStyle} />
                                ) : (
                                    `R$ ${parseFloat(item.preco).toFixed(2)}`
                                )}
                            </td>

                            <td style={{ ...tableCellStyle, width: '150px' }}>
                                {editingItem && editingItem.id === item.id ? (
                                    <button 
                                        type="button" 
                                        onClick={handleSaveEdit} 
                                        style={{ ...buttonStyle, backgroundColor: '#007BFF' }}>
                                        <FaRegSave /> Salvar
                                    </button>
                                ) : (
                                    <div style={{ display: 'flex', gap: '5px' }}>
                                        <button 
                                            type="button" 
                                            onClick={() => handleEditClick(item)} 
                                            style={{ ...buttonStyle, backgroundColor: '#ffc107' }}>
                                            <FaRegEdit /> Editar
                                        </button>
                                        <button 
                                            type="button" 
                                            onClick={() => handleDelete(item.id)} 
                                            style={{ ...buttonStyle, backgroundColor: '#DC3545' }}>
                                            <FaTrashAlt />
                                        </button>
                                    </div>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
    </div>
    </div>
  );
}
const tableHeaderStyle = { padding: '10px', textAlign: 'left', border: '1px solid #ccc' };
const tableCellStyle = { padding: '10px', border: '1px solid #ccc', verticalAlign: 'middle' };
const inputStyle = { width: '90%', padding: '5px' };
const buttonStyle = { padding: '5px 10px', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '3px' };
