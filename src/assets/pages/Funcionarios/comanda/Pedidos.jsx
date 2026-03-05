import { useState, useEffect } from "react";
import { PatternFormat } from "react-number-format";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import "../comanda/Comanda.css";
import Head from "../Head";
import Titulo from "../Titulo";
import "../comanda/Pedidos.css";

export default function Massas() {
  const navigate = useNavigate();

  const [bolas, setBolas] = useState([]);
  const [picoles, setPicoles] = useState([]);
  const [sobremesas, setSobremesas] = useState([]);
  const [potes, setPotes] = useState([]);
  const [bebidas, setBebidas] = useState([]);
  const [acrescimos1, setAcrescimos1] = useState([]);
  const [acrescimos2, setAcrescimos2] = useState([]);
  const [acrescimos3, setAcrescimos3] = useState([]);
  const [comandasOcupadas, setComandasOcupadas] = useState([]);

  const fetchComandasOcupadas = async () => {
    try {
      const response = await axios.get(
        "http://localhost:3001/api/comandas-ativas"
      );
      setComandasOcupadas(response.data);
    } catch (error) {
      console.error("Erro ao buscar comandas ocupadas:", error);
    }
  };

  const fetchBolas = async () => {
    try {
      const response = await axios.get("http://localhost:3001/api/bolas");
      setBolas(response.data);
    } catch (error) {
      console.error("Erro ao buscar produtos:", error);
    }
  };

  const fetchPicoles = async () => {
    try {
      const response = await axios.get("http://localhost:3001/api/picoles");
      setPicoles(response.data);
    } catch (error) {
      console.error("Erro ao buscar produtos:", error);
    }
  };

  const fetchSobremesas = async () => {
    try {
      const response = await axios.get("http://localhost:3001/api/sobremesas");
      setSobremesas(response.data);
    } catch (error) {
      console.error("Erro ao buscar produtos:", error);
    }
  };

  const fetchPotes = async () => {
    try {
      const response = await axios.get("http://localhost:3001/api/potes");
      setPotes(response.data);
    } catch (error) {
      console.error("Erro ao buscar produtos:", error);
    }
  };

  const fetchBebibas = async () => {
    try {
      const response = await axios.get("http://localhost:3001/api/bebidas");
      setBebidas(response.data);
    } catch (error) {
      console.error("Erro ao buscar produtos:", error);
    }
  };

  const fetchAcrescimo1 = async () => {
    try {
      const response = await axios.get("http://localhost:3001/api/acrescimo");
      setAcrescimos1(response.data);
    } catch (error) {
      console.error("Erro ao buscar produtos:", error);
    }
  };

  const fetchAcrescimo2 = async () => {
    try {
      const response = await axios.get("http://localhost:3001/api/acrescimo");
      setAcrescimos2(response.data);
    } catch (error) {
      console.error("Erro ao buscar produtos:", error);
    }
  };

  const fetchAcrescimo3 = async () => {
    try {
      const response = await axios.get("http://localhost:3001/api/acrescimo");
      setAcrescimos3(response.data);
    } catch (error) {
      console.error("Erro ao buscar produtos:", error);
    }
  };

  useEffect(() => {
    fetchComandasOcupadas();
    fetchBolas();
    fetchPicoles();
    fetchSobremesas();
    fetchPotes();
    fetchBebibas();
    fetchAcrescimo1();
    fetchAcrescimo2();
    fetchAcrescimo3();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    let newValue = value;
    if (name === "nome_comanda") {
      newValue = capitalizeText(value);
    }

    if (name === "n_comanda") {
      const nComanda = parseInt(value);

      if (nComanda < 1 || nComanda > 15) {
        setForm({ ...form, n_comanda: "" });
        window.alert("O número da comanda deve ser entre 1 e 15.");
        return;
      }

      if (comandasOcupadas.includes(nComanda)) {
        window.alert(
          `Comanda ${nComanda} está aberta. favor verificar as comandas`
        );
        navigate(`/comandas`);
      } else {
        setForm({ ...form, [name]: newValue });
      }
    } else {
      setForm({ ...form, [name]: newValue });
    }
  };

  const [form, setForm] = useState({
    id: null,
    nome_comanda: "",
    fone: "",
    n_comanda: "",
    pagamento: "",
    status: "",
    total: 0,
    pedidos: [],
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const missingFields = [];

    if (!form.nome_comanda || form.nome_comanda.trim() === "") {
      missingFields.push("Nome da Comanda");
    }
    if (!form.n_comanda) {
      missingFields.push("Número da Comanda");
    }
    if (!form.pagamento) {
      missingFields.push("Forma de Pagamento");
    }
    if (!form.status) {
      missingFields.push("Status do Pagamento");
    }

    const missingIndividualNamesIndices = [];
    form.pedidos.forEach((pedido, index) => {
      if (!pedido.nome_comanda_ind || pedido.nome_comanda_ind.trim() === "") {
        missingIndividualNamesIndices.push(index + 1);
      }
    });

    if (missingIndividualNamesIndices.length > 0) {
      missingFields.push(
        `Nome(s) individual(is) do(s) pedido(s) (Pessoa(s) nº: ${missingIndividualNamesIndices.join(
          ", "
        )})`
      );
    }

    if (missingFields.length > 0) {
      const alertMessage =
        "Por favor, preencha os campos obrigatórios:\n\n- " +
        missingFields.join("\n- ");
      window.alert(alertMessage);
      return;
    }

    const formPrincipal = {
      ...form,
      total: parseFloat(totalComanda.toFixed(2)),
      pedidos: undefined,
    };

    const payload = {
      form: formPrincipal,
      pedidos: form.pedidos,
    };

    try {
      if (form.id) {
        await axios.put(
          `http://localhost:3001/api/comanda/${form.id}`,
          payload
        );
      } else {
        await axios.post("http://localhost:3001/api/comanda", payload);
      }

      setForm({
        id: null,
        nome_comanda: "",
        fone: "",
        n_comanda: "",
        pagamento: "",
        status: "",
        total: 0,
        pedidos: [],
      });
      setTotalComanda(0);
      setPessoas(null);

      window.alert("Pedido salvo com sucesso!");
      navigate("/comandas");
    } catch (error) {
      console.error("Erro ao salvar comanda:", error);
      window.alert("ERRO ao salvar comanda. Verifique o console.");
    }
  };

  const [totalComanda, setTotalComanda] = useState(0);

  const [pessoas, setPessoas] = useState(null);

  useEffect(() => {
    const listasDeProdutos = {
      qtd_bolas: bolas,
      sobremesas: sobremesas,
      picoles: picoles,
      potes: potes,
      bebidas: bebidas,
      acrescimo1: acrescimos1,
      acrescimo2: acrescimos2,
      acrescimo3: acrescimos3,
    };

    const camposDeId = [
      "qtd_bolas",
      "sobremesas",
      "picoles",
      "potes",
      "bebidas",
      "acrescimo1",
      "acrescimo2",
      "acrescimo3",
    ];

    let somaGeral = 0;

    form.pedidos.forEach((pedido) => {
      let subtotalPedido = 0;

      camposDeId.forEach((campo) => {
        const idSelecionado = pedido[campo];
        const lista = listasDeProdutos[campo];

        if (idSelecionado && lista) {
          const itemSelecionado = lista.find(
            (item) => String(item.id) === String(idSelecionado)
          );

          if (itemSelecionado) {
            subtotalPedido += parseFloat(itemSelecionado.preco) || 0;
          }
        }
      });
      somaGeral += subtotalPedido;
    });

    setTotalComanda(somaGeral);
  }, [
    form.pedidos,
    bolas,
    picoles,
    sobremesas,
    potes,
    bebidas,
    acrescimos1,
    acrescimos2,
    acrescimos3,
  ]);

  const initialPedido = {
    nome_comanda_ind: "",
    qtd_bolas: "",
    sobremesas: "",
    picoles: "",
    potes: "",
    bebidas: "",
    acrescimo1: "",
    acrescimo2: "",
    acrescimo3: "",
  };

  const MostrarQtd = (event) => {
    const value = event.target.value;
    const numPessoas = value ? parseInt(value.split(" ")[0]) : 0;

    setPessoas(value);

    setForm((prevForm) => {
      const novosPedidos = Array.from({ length: numPessoas }, (_, index) => {
        return prevForm.pedidos[index] || { ...initialPedido };
      });

      return { ...prevForm, pedidos: novosPedidos };
    });
  };

  const handlePedidoChange = (index, e) => {
    const { name, value } = e.target;

    let newValue = value;
    if (name === "nome_comanda_ind") {
      newValue = capitalizeText(value);
    }

    setForm((prevForm) => {
      const novosPedidos = [...prevForm.pedidos];

      novosPedidos[index] = {
        ...novosPedidos[index],
        [name]: newValue,
      };

      return { ...prevForm, pedidos: novosPedidos };
    });
  };

  const capitalizeText = (value) => {
    if (!value) return value;
    return value.charAt(0).toUpperCase() + value.slice(1);
  };

  return (
    <div>
      <div>
        <Titulo />
      </div>
      <div className="container-massas">
        <Head />
      </div>
      <form onSubmit={handleSubmit}>
        <div>
          <div className="container-titulo-comanda">
            <div className="container-qtd-clientes">
              <h3>Nº da comanda: </h3>
              <input
                className="input-comanda"
                type="number"
                min="1"
                max="15"
                name="n_comanda"
                onChange={handleChange}
                value={form.n_comanda}
                required
              />
            </div>
            <div className="container-qtd-clientes">
              <h3>Qtd. de clientes:</h3>
              <select onChange={MostrarQtd} className="select-cliente">
                <option value=""> --- </option>
                <option value="1 cliente">Um Cliente (1)</option>
                <option value="2 clientes">Dois clientes (2)</option>
                <option value="3 clientes">Três clientes (3)</option>
                <option value="4 clientes">Quatro clientes (4)</option>
                <option value="5 clientes">Cinco clientes (5)</option>
                <option value="6 clientes">Seis clientes (6)</option>
                <option value="7 clientes">Sete clientes (7)</option>
                <option value="8 clientes">Oito clientes (8) </option>
                <option value="9 clientes">Nove clientes (9) </option>
                <option value="10 clientes">Dez clientes (10) </option>
              </select>
            </div>
            <div className="container-pagamento">
              <h3>Pagamento:</h3>
              <select
                className="select-cliente"
                onChange={handleChange}
                value={form.pagamento}
                name="pagamento"
              >
                <option value=""> --- </option>
                <option value="Crédito">Crédito</option>
                <option value="Débito">Débito</option>
                <option value="Dinheiro">Dinheiro</option>
                <option value="Pix">Pix</option>
              </select>
              <h3>Status:</h3>
              <select
                className="select-cliente"
                onChange={handleChange}
                name="status"
                value={form.status}
              >
                <option value="">---</option>
                <option value="Não efetuado">Não efetuado</option>
                <option value="Pago">Pago</option>
              </select>
            </div>
            <div className="container-total">
              <h3>Total:</h3>
              <div
                className="container-soma-total"
                onChange={handleChange}
                value={form.total}
                name="total"
              >
                <p>{totalComanda.toFixed(2).replace(".", ",")}</p>
              </div>
            </div>
          </div>
          <div className="container-titulo-comanda2">
            <div className="container-n-comanda">
              <h3>Nome: </h3>
              <input
                className="input-nome-comanda"
                type="text"
                name="nome_comanda"
                onChange={handleChange}
                value={form.nome_comanda}
                required
              />
            </div>
            <div className="container-n-comanda">
              <h3>Fone: </h3>
              <PatternFormat
                className="input-nome-comanda"
                id="telefone"
                type="text"
                name="fone"
                format="(##)#####-####"
                placeholder="(DDD)      -    "
                onChange={handleChange}
                value={form.fone}
                required
              />
            </div>
          </div>
          <div className="container-comanda-toda">
            {form.pedidos.map((pedido, index) => (
              <div className="container-comandas" key={index}>
                <div className="container-comanda-ind">
                  <div className="h2-comanda">
                    <h2>{index + 1}ª pessoa</h2>
                  </div>
                  <input
                    className="input-nome"
                    placeholder="Nome"
                    name="nome_comanda_ind"
                    value={pedido.nome_comanda_ind}
                    onChange={(e) => handlePedidoChange(index, e)}
                  ></input>
                  <div className="container-itens-comanda">
                    <div className="container-comanda">
                      <div className="container-comanda-itens">
                        <label className="label-comanda-qtd-bolas">
                          Qtd. de bolas:
                        </label>
                        <div className="itens-comanda">
                          <select
                            className="select-comanda"
                            name="qtd_bolas"
                            onChange={(e) => handlePedidoChange(index, e)}
                            value={pedido.qtd_bolas}
                          >
                            <option value="">---</option>
                            {bolas.map((bola) => (
                              <option key={bola.id} value={bola.id}>
                                {bola.nome}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                    <div className="container-comanda">
                      <div className="container-comanda-itens">
                        <label className="label-comanda-qtd-bolas">
                          Sobremesas:
                        </label>
                        <div className="itens-comanda">
                          <select
                            className="select-comanda"
                            onChange={(e) => handlePedidoChange(index, e)}
                            name="sobremesas"
                            value={pedido.sobremesa}
                          >
                            <option value="">---</option>
                            {sobremesas.map((sobremesa) => (
                              <option key={sobremesa.id} value={sobremesa.id}>
                                {sobremesa.nome}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                    <div className="container-comanda">
                      <div className="container-comanda-itens">
                        <label className="label-comanda-qtd-bolas">
                          Picolés:
                        </label>
                        <div className="itens-comanda">
                          <select
                            className="select-comanda"
                            name="picoles"
                            onChange={(e) => handlePedidoChange(index, e)}
                            value={pedido.picole}
                          >
                            <option value="">---</option>
                            {picoles.map(
                              (picole) =>
                                picole.quantidade > 0 && (
                                  <option key={picole.id} value={picole.id}>
                                    {picole.nome}
                                  </option>
                                )
                            )}
                          </select>
                        </div>
                      </div>
                    </div>
                    <div className="container-comanda">
                      <div className="container-comanda-itens">
                        <label className="label-comanda-qtd-bolas">
                          Potes:
                        </label>
                        <div className="itens-comanda">
                          <select
                            className="select-comanda"
                            onChange={(e) => handlePedidoChange(index, e)}
                            name="potes"
                            value={pedido.pote}
                          >
                            <option value="">---</option>
                            {potes.map(
                              (potes) =>
                                potes.quantidade > 0 && (
                                  <option key={potes.id} value={potes.id}>
                                    {potes.nome}
                                  </option>
                                )
                            )}
                          </select>
                        </div>
                      </div>
                    </div>
                    <div className="container-comanda">
                      <div className="container-comanda-itens">
                        <label className="label-comanda-qtd-bolas">
                          Bebidas:
                        </label>
                        <div className="itens-comanda">
                          <select
                            className="select-comanda"
                            onChange={(e) => handlePedidoChange(index, e)}
                            name="bebidas"
                            value={pedido.bebida}
                          >
                            <option value="">---</option>
                            {bebidas.map(
                              (bebida) =>
                                bebida.quantidade > 0 && (
                                  <option key={bebida.id} value={bebida.id}>
                                    {bebida.nome}
                                  </option>
                                )
                            )}
                          </select>
                        </div>
                      </div>
                    </div>
                    <div className="container-comanda">
                      <div className="container-comanda-itens">
                        <label className="label-comanda-qtd-bolas">
                          1º acrescimo:
                        </label>
                        <div className="itens-comanda">
                          <select
                            className="select-comanda"
                            onChange={(e) => handlePedidoChange(index, e)}
                            name="acrescimo1"
                            value={pedido.acrescimo1}
                          >
                            <option value="">---</option>
                            {acrescimos1.map((acrescimo1) => (
                              <option key={acrescimo1.id} value={acrescimo1.id}>
                                {acrescimo1.nome}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                    <div className="container-comanda">
                      <div className="container-comanda-itens">
                        <label className="label-comanda-qtd-bolas">
                          2º acrescimo:
                        </label>
                        <div className="itens-comanda">
                          <select
                            className="select-comanda"
                            onChange={(e) => handlePedidoChange(index, e)}
                            name="acrescimo2"
                            value={pedido.acrescimo2}
                          >
                            <option value="">---</option>
                            {acrescimos2.map((acrescimo2) => (
                              <option key={acrescimo2.id} value={acrescimo2.id}>
                                {acrescimo2.nome}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                    <div className="container-comanda">
                      <div className="container-comanda-itens">
                        <label className="label-comanda-qtd-bolas">
                          3º acrescimo:
                        </label>
                        <div className="itens-comanda">
                          <select
                            className="select-comanda"
                            onChange={(e) => handlePedidoChange(index, e)}
                            name="acrescimo3"
                            value={pedido.acrescimo3}
                          >
                            <option value="">---</option>
                            {acrescimos3.map((acrescimo3) => (
                              <option key={acrescimo3.id} value={acrescimo3.id}>
                                {acrescimo3.nome}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="container-botao">
            <button type="submit" className="botao-confirmar">
              Confirmar
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
