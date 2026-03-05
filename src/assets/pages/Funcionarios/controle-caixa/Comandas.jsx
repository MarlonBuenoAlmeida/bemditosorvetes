import { useState, useEffect } from "react";
import axios from "axios";
import Head from "../Head";
import Titulo from "../Titulo";

import { FaRegEdit, FaRegSave, FaPlus, FaTrashAlt } from "react-icons/fa";
import "./Comandas.css";

export default function Comandas() {

  const getHojeLocalFormatado = () => {
    const today = new Date();
    
    const offset = today.getTimezoneOffset() * 60000;
    
    const localTime = new Date(today.getTime() - offset);
    
    return localTime.toISOString().split('T')[0];
};
  
  const hojeFormatado = getHojeLocalFormatado();

  const [produtos, setProdutos] = useState({
    bolas: [],
    sobremesas: [],
    picoles: [],
    potes: [],
    bebidas: [],
    acrescimos1: [],
  });

  const [selectedDate, setSelectedDate] = useState(hojeFormatado);
  
  const [acrescimoId, setAcrescimoId] = useState(null);
  const [form, setForm] = useState({});
  const [comandas, setComandas] = useState([]);
  const [alertMessage, setAlertMessage] = useState(null);
  const [comandaInd, setComandaInd] = useState([]);
  const [searchComanda, setSearchComanda] = useState('');
  const [tempIdCounter, setTempIdCounter] = useState(-1);

  useEffect(() => {
    fetchComandas(selectedDate);
    fetchProdutos();
  }, [selectedDate]);

  const displayData = (dateString) => { 
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-');
  return `${day}/${month}/${year}`;
  };
  const handleDateChange = (e) => {
    setSelectedDate(e.target.value); 
  };

  const handleSearchChange = (e) => {
    setSearchComanda(e.target.value);
  };

  const comandasFiltradas = comandas.filter(comanda => {
      if (!searchComanda) {
          return true;
      }
      return comanda.n_comanda.toString() === searchComanda;
  });

  const fetchProdutos = async () => {
    try {
      const [
        bolasRes,
        sobremesasRes,
        picolesRes,
        potesRes,
        bebidasRes,
        acrescimosRes,
      ] = await Promise.all([
        axios.get("http://localhost:3001/api/bolas"),
        axios.get("http://localhost:3001/api/sobremesas"),
        axios.get("http://localhost:3001/api/picoles"),
        axios.get("http://localhost:3001/api/potes"),
        axios.get("http://localhost:3001/api/bebidas"),
        axios.get("http://localhost:3001/api/acrescimo"),
      ]);

      setProdutos({
        bolas: bolasRes.data,
        sobremesas: sobremesasRes.data,
        picoles: picolesRes.data,
        potes: potesRes.data,
        bebidas: bebidasRes.data,
        acrescimos1: acrescimosRes.data,
      });
    } catch (error) {
      console.error("Erro ao buscar listas de produtos:", error);
    }
  };

  const fetchComandaInd = async (comandaId) => {
    try {
      const response = await axios.get(
        `http://localhost:3001/api/comanda_individual/${comandaId}`
      );
      setComandaInd(response.data);
    } catch (error) {
      console.error("Erro ao buscar itens individuais:", error);
      setComandaInd([]);
    }
  };

  const fetchComandas = async (date) => {
    try {
      const response = await axios.get(`http://localhost:3001/api/comandas?data=${date}`);

      const Comandas = response.data.sort((a, b) => {
        const statusA = a.status === "Não efetuado" ? 0 : 1;
        const statusB = b.status === "Não efetuado" ? 0 : 1;
        return statusA - statusB;
      });

      setComandas(Comandas);
    } catch (error) {
      console.error("Erro ao buscar comandas:", error);
    }
  };

  const findProductPrice = (fieldName, productId) => {
    if (!productId || !fieldName) return 0;

    const productType = {
      qtd_bolas: "bolas",
      sobremesas: "sobremesas",
      picoles: "picoles",
      potes: "potes",
      bebidas: "bebidas",
      acrescimo1: "acrescimos1",
    }[fieldName];

    if (!productType) return 0;

    const category = produtos[productType];

    if (category) {
      const product = category.find((p) => p.id == productId);
      return parseFloat(product?.preco || 0);
    }
    return 0;
  };

  const calculateItemTotal = (item) => {
    let total = 0;

    const fieldsToSum = [
      "qtd_bolas",
      "sobremesas",
      "picoles",
      "potes",
      "bebidas",
      "acrescimo1",
    ];

    fieldsToSum.forEach((fieldName) => {
      const productId = item[fieldName];
      if (productId) {
        const price = findProductPrice(fieldName, productId);
        total += price;
      }
    });
    return total;
  };

  const handleComandaIndChange = (e, itemId) => {
    const { name, value } = e.target;

    setComandaInd((prevItems) =>
      prevItems.map((item) => {
        if (item.id === itemId) {
          const itemWithNewValue = { ...item, [name]: value };

          itemWithNewValue.preco = calculateItemTotal(itemWithNewValue);

          return itemWithNewValue;
        }
        return item;
      })
    );
  };

  const handleAdicionarNovoItem = () => {
    const newId = tempIdCounter;

    setComandaInd((prevItems) => [
      ...prevItems,
      {
        id: newId,
        comanda_id: form.id,
        nome_comanda_ind:'',
        qtd_bolas: "",
        sobremesas: "",
        picoles: "",
        potes: "",
        bebidas: "",
        acrescimo1: "",
        preco: 0,
      },
    ]);

    setTempIdCounter((prevCount) => prevCount - 1);
  };

  const handleRemoverItem = (itemId) => {
    setComandaInd((prevItems) =>
      prevItems.filter((item) => item.id !== itemId)
    );
  };

  const handleAcrescimoClick = (comanda) => {
    setAcrescimoId(comanda.id);
    setForm(comanda);
    fetchComandaInd(comanda.id);
    setTempIdCounter(-1);
  };

  const calcularNovoTotal = () => {
    return comandaInd.reduce((acc, item) => {
      const precoItem = parseFloat(item.preco) || 0;
      return acc + precoItem;
    }, 0);
  };

  const handleSalvarAcrescimo = async () => {
    const novoTotalVendas = calcularNovoTotal();
    const novoTotalFormatado = novoTotalVendas.toFixed(2);

    const itensExistentes = comandaInd.filter((item) => item.id > 0);
    const itensNovos = comandaInd.filter((item) => item.id < 0);

    try {
      await axios.put(
        `http://localhost:3001/api/comanda_individual/update_all/${form.id}`,
        {
          itensExistentes: itensExistentes,
          itensNovos: itensNovos,
          novoTotal: novoTotalFormatado,
          novoPagamento: form.pagamento,
          novoStatus: form.status,
        }
      );

      setForm((prevForm) => ({ ...prevForm, total: novoTotalFormatado }));

      await fetchComandas(selectedDate);

      setAlertMessage("Comanda e acréscimos atualizados com sucesso!");
      setTimeout(() => setAlertMessage(null), 3000);
    } catch (error) {
      console.error("Erro ao salvar itens individuais:", error);
      setAlertMessage("ERRO ao salvar itens. Verifique o console.");
      setTimeout(() => setAlertMessage(null), 3000);
    }

    setAcrescimoId(null);
    setComandaInd([]);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleEdit = (comanda) => {
    setForm(comanda);
  };

  const handleSubmit = async () => {
    try {
      if (form.id) {
        await axios.put(`http://localhost:3001/api/comanda/${form.id}`, form);
        setAlertMessage("Alteração salva com sucesso!");
        setTimeout(() => setAlertMessage(null), 3000);
      } else setForm({});
      fetchComandas(selectedDate);
    } catch (error) {
      console.error("Erro ao salvar produto:", error);
      setAlertMessage("Erro ao salvar alteração.");
      setTimeout(() => setAlertMessage(null), 3000);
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
      <div className="container-comandas-toda">
        <div className="container-data-selecao">
        <label className="container-label-data">
            Pedidos da Data: 
            <input 
                type="date" 
                value={selectedDate} 
                onChange={handleDateChange} 
                className="input-data-comanda"
            />
        </label>
        
    </div>
    <p className="data-hoje">{displayData(selectedDate)}</p>
        <div className="container-busca-comanda">
        <label className="container-label-comanda">
            Buscar Nº Comanda:
            <input
                type="number"
                value={searchComanda}
                onChange={handleSearchChange}
                placeholder="Nº comanda"
                className="input-n-comanda"
                min='1'
                max='15'
            />
        </label>
    </div>
        <div className="salvo-sucesso">{alertMessage}</div>
        <div className="container-titulo-comandas">
          <div className="container-cada-info-comandas">
            <p>Nº Comanda:</p>
          </div>
          <div className="container-cada-info-comandas">
            <p>Nome:</p>
          </div>
          <div className="container-cada-info-comandas">
            <p>Forma:</p>
          </div>
          <div className="container-cada-info-comandas">
            <p>Pagamento:</p>
          </div>
          <div className="container-cada-info-comandas">
            <p>Valor:</p>
          </div>
          <div className="container-cada-info-comandas">
            <p>Itens</p>
          </div>
          <div className="container-cada-info-comandas">
            <p>Ações</p>
          </div>
        </div>
        <form>
          {comandasFiltradas.map((comanda) => (
            <div key={comanda.id}>
              <div className="container-titulo-comandas-valores">
                <div className="container-cada-info-comandas-valores">
                  <p>{comanda.n_comanda}</p>
                </div>
                <div className="container-cada-info-comandas-valores-nome">
                  <p>{comanda.nome_comanda}</p>
                </div>
                <div className="container-cada-info-comandas-valores">
                  <select
                    className="select-comandas"
                    name="pagamento"
                    value={
                      comanda.id === form.id
                        ? form.pagamento
                        : comanda.pagamento
                    }
                    onChange={comanda.id === form.id ? handleChange : undefined}
                    disabled={comanda.id !== form.id}
                  >
                    {["Crédito", "Débito", "Dinheiro", "Pix"].map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="container-cada-info-comandas-valores">
                  <select
                    className={`select-comandas ${
                      comanda.status === "Pago"
                        ? "status-pago"
                        : "status-não-efetuado"
                    }`}
                    name="status"
                    value={
                      comanda.id === form.id ? form.status : comanda.status
                    }
                    onChange={comanda.id === form.id ? handleChange : undefined}
                    disabled={comanda.id !== form.id}
                  >
                    <option value="Não efetuado">Não efetuado</option>
                    <option value="Pago">Pago</option>
                  </select>
                </div>
                <div className="container-cada-info-comandas-valores">
                  <p>R$: {comanda.total}</p>
                </div>
                <div className="container-cada-info-comandas-valores-edit-salvar">
                  <button
                    type="button"
                    onClick={() => handleAcrescimoClick(comanda)}
                  >
                    <FaPlus />
                  </button>
                </div>
                <div className="container-cada-info-comandas-valores-edit-salvar">
                  {comanda.id === form.id ? (
                    <div>
                      <button
                        className="botao-comandas-editar"
                        type="button"
                        onClick={() => handleSubmit()}
                      >
                        <FaRegSave />
                        Salvar
                      </button>
                    </div>
                  ) : (
                    <div className="container-icon-comandas-editar">
                      <button
                        className="botao-comandas-salvar"
                        type="button"
                        onClick={() => handleEdit(comanda)}
                      >
                        <FaRegEdit />
                        Editar
                      </button>
                    </div>
                  )}
                </div>
              </div>
              {acrescimoId === comanda.id && (
                <div className="container-acrescimos-detalhe">
                  <div className="container-titulo-itens-ind">
                    <div className="container-cada-info-comandas-acresc">
                      <p>Nome</p>
                    </div>
                    <div className="container-cada-info-comandas-acresc">
                      <p>Bolas</p>
                    </div>
                    <div className="container-cada-info-comandas-acresc">
                      <p>Sobremesas</p>
                    </div>    
                    <div className="container-cada-info-comandas-acresc">
                      <p>Picoles</p>
                    </div>    
                    <div className="container-cada-info-comandas-acresc"> 
                      <p>Potes</p>
                    </div>    
                    <div className="container-cada-info-comandas-acresc"> 
                      <p>Bebidas</p>
                    </div>    
                    <div className="container-cada-info-comandas-acresc">  
                      <p>Acrés. 1</p>
                    </div>    
                    <div className="container-cada-info-comandas-acresc"> 
                      <p>Preço (R$)</p>
                    </div>  
                    <div className="container-cada-info-comandas-acresc">
                      <p>Remover</p>
                    </div>    
                  </div>
                  {comandaInd.map((itemIndividual) => (
                    <div
                      className="container-valores-itens-ind"
                      key={itemIndividual.id}>
                        <div className="container-select-acresc">
                          <div className="campo-somente-leitura-acresc">
                              {itemIndividual.nome_comanda_ind}
                          </div>                          
                        </div>
                        <div className="container-select-acresc">
                          <select className="select-acresc"
                            name="qtd_bolas"
                            value={itemIndividual.qtd_bolas}
                            onChange={(e) =>
                              handleComandaIndChange(e, itemIndividual.id)
                            }
                          >
                            <option value=""> --- </option>
                            {produtos.bolas.map((bola) => (
                              <option key={bola.id} value={bola.id}>
                                {bola.nome}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="container-select-acresc">
                          <select className="select-acresc"
                            name="sobremesas"
                            value={itemIndividual.sobremesas}
                            onChange={(e) =>
                              handleComandaIndChange(e, itemIndividual.id)
                            }
                          >
                            <option value=""> --- </option>
                            {produtos.sobremesas.map((sobremesa) => (
                              <option key={sobremesa.id} value={sobremesa.id}>
                                {sobremesa.nome}
                              </option>
                            ))}
                          </select>
                        </div>  
                        <div className="container-select-acresc">
                          <select className="select-acresc"
                            name="picoles"
                            value={itemIndividual.picoles}
                            onChange={(e) =>
                              handleComandaIndChange(e, itemIndividual.id)
                            }
                          >
                            <option value=""> --- </option>
                            {produtos.picoles.map((picole) => (
                              <option key={picole.id} value={picole.id}>
                                {picole.nome}
                              </option>
                            ))}
                          </select>
                        </div>  
                        <div className="container-select-acresc">
                          <select className="select-acresc"
                            name="potes"
                            value={itemIndividual.potes}
                            onChange={(e) =>
                              handleComandaIndChange(e, itemIndividual.id)
                            }
                          >
                            <option value=""> --- </option>
                            {produtos.potes.map((pote) => (
                              <option key={pote.id} value={pote.id}>
                                {pote.nome}
                              </option>
                            ))}
                          </select>
                        </div>  
                        <div className="container-select-acresc">
                          <select className="select-acresc"
                            name="bebidas"
                            value={itemIndividual.bebidas}
                            onChange={(e) =>
                              handleComandaIndChange(e, itemIndividual.id)
                            }
                          >
                            <option value=""> --- </option>
                            {produtos.bebidas.map((bebida) => (
                              <option key={bebida.id} value={bebida.id}>
                                {bebida.nome}
                              </option>
                            ))}
                          </select>
                        </div>  
                        <div className="container-select-acresc"> 
                           <select className="select-acresc"
                            name="acrescimo1"
                            value={itemIndividual.acrescimo1}
                            onChange={(e) =>
                              handleComandaIndChange(e, itemIndividual.id)
                            }>
                        <option value=""> --- </option>
                        {produtos.acrescimos1.map((acrescimo) => (
                          <option key={acrescimo.id} value={acrescimo.id}>
                            {acrescimo.nome}
                          </option>
                        ))}
                      </select>
                          </div>
                      <div className="container-select-acresc-preco">    
                       <p>R$ {parseFloat(itemIndividual.preco).toFixed(2)}</p>
                      </div>
                      <div className="container-select-acresc-preco">
                        <button
                          type="button"
                          onClick={() => handleRemoverItem(itemIndividual.id)}
                        >
                          <FaTrashAlt />
                        </button>
                      </div>
                    </div>
                  ))}
                  <div className="container-acrescimo-botoes">
                    <div className="container-botoes-salvar">
                      <button
                        type="button"
                        onClick={handleAdicionarNovoItem}
                        className="botao-acrescimo-adicionar">
                        <FaPlus />Novos acréscimos
                      </button>
                      <button
                        type="button"
                        onClick={handleSalvarAcrescimo}
                        className="botao-acrescimo-confirmar">
                        <FaRegSave />Salvar acréscimos
                      </button>
                    </div> 
                  </div>
                </div>
              )}
            </div>
          ))}
        </form>
      </div>
    </div>
  );
}
