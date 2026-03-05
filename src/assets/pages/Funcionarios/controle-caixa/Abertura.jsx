import { useEffect, useState } from "react";
import { Link } from "react-router";

import Head from "../Head";
import Titulo from "../Titulo";
import "./Caixa.css";

export default function Abertura() {

  const dataAtual = () => {
    const hoje = new Date();
    const opcoes = { day: "2-digit", month: "2-digit", year: "numeric" };

    return hoje.toLocaleDateString("pt-BR", opcoes);
  };

  const [valores, setValores] = useState({
    dinheiro: 0,
    total: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    const newValue = parseFloat(value) || 0;

    setValores((prev) => {
        const mudarValores = { 
            ...prev, 
            [name]: newValue 
        };
        
        if (name === 'dinheiro') {
            mudarValores.total = newValue;
        }

        return mudarValores;
    });
};
    const handleSalvarAbertura = () => {
   const dadosParaEnviar = {
     dinheiro: valores.dinheiro, 
     total: valores.total,
   };

    fetch("http://localhost:3001/api/abertura_caixa", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(dadosParaEnviar),
        })
        .then((response) => {
            if (!response.ok) {
            throw new Error("Erro ao salvar a abertura");
            }
            return response.json();
        })
        .then((data) => {
            alert(data.message);
        })
        .catch((err) => {
            alert(`Erro: ${err.message}`);
        });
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
        <div className="container-titulo-caixa">
          <Link className="link" to="/abertura_caixa">
            <h3>Abertura de caixa</h3>
          </Link>
          <Link className="link" to="/movimentacao_caixa">
            <h3>Movimentação de caixa</h3>
          </Link>
          <Link className="link" to="/fechamento_caixa">
            <h3>Fechamento de caixa</h3>
          </Link>
          <Link className="link" to="/relatorio_caixa">
            <h3>Relatorios</h3>
          </Link>

        </div>
      </div>
      <div className="container-caixa-todo">
        <div className="container-caixa-numeros">
          <div className="container-caixa-data">
            <div className="container-data">
              <div className="container-data-atual">
                <p className="data-hoje">{dataAtual()}</p>
              </div>
              <div className="container-botao-caixa">
                <button
                  className="botao-salvar"
                  onClick={handleSalvarAbertura}>
                  Salvar
                </button>
              </div>
            </div>
            <div className="container-caixa-info">
              <div>
                <div className="container-valor">
                  <p>Dinheiro:</p>
                </div>
                <div className="container-valor">
                  <p>Total:</p>
                </div>
              </div>
              <div>
                <div className="container-valor">
                  <p>R$</p>
                  <input name="dinheiro"
                  className="input-reforco"
                  type="number"
                  value={valores.dinheiro === 0 ? "" : valores.dinheiro}
                  onChange={handleChange}
                  />
                </div>
                <div className="container-valor">
                    <p>R$
                        {valores.total.toLocaleString("pt-BR", { 
                        minimumFractionDigits: 2, 
                        maximumFractionDigits: 2 
                        })}
                    </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
