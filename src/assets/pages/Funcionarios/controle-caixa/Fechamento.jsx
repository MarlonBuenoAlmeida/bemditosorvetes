import { useEffect, useState } from "react";
import { Link } from "react-router";

import Head from "../Head";
import Titulo from "../Titulo";
import "./Caixa.css";

export default function Fechamento() {
  const [descricao, setDescricao] = useState(null);

  const descricoes = (desc) => {
    setDescricao(desc);
  };

 
  const [dinheiroFinal, setDinheiroFinal] = useState(0);
  const [abertura, setAbertura] = useState(0);

  const dataAtual = () => {
    const hoje = new Date();
    const opcoes = { day: "2-digit", month: "2-digit", year: "numeric" };

    return hoje.toLocaleDateString("pt-BR", opcoes);
  };

  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [valores, setValores] = useState({
    credito: 0,
    debito: 0,
    dinheiro: 0,
    pix: 0,
    reforco: 0,
    retirada: 0,
  });

  useEffect(() => {
    fetch("http://localhost:3001/api/fechamento_caixa")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Erro na rede ou no servidor");
        }
        return response.json();
      })
      .then((data) => {
        setAbertura(parseFloat(data.dinheiro_abertura) || 0);

        setValores((prev) => ({
          ...prev,
          credito: parseFloat(data.credito) || 0,
          debito: parseFloat(data.debito) || 0,
          dinheiro: parseFloat(data.dinheiro) || 0,
          pix: parseFloat(data.pix) || 0,
          reforco: parseFloat(data.reforco) || 0,
          retirada: parseFloat(data.retirada) || 0,
        }));
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  useEffect(() => {

    const novoDinheiroEmCaixa = 
     abertura + 
     valores.dinheiro + 
     valores.reforco - 
     valores.retirada;

     setDinheiroFinal(novoDinheiroEmCaixa);

     const totalGeral =
       valores.credito + 
       valores.debito + 
       valores.pix + 
       novoDinheiroEmCaixa;
    
    setTotal(totalGeral);
    }, [valores, abertura]);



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
              
            </div>
            <div className="container-caixa-info">
              <div>
                <div className="container-valor">
                  <p>Abertura:</p>
                </div>
                <div className="container-valor">
                  <p>Crédito:</p>
                </div>
                <div className="container-valor">
                  <p>Debito:</p>
                </div>
                <div className="container-valor">
                  <p>Dinheiro:</p>
                </div>
                <div className="container-valor">
                  <p>Pix:</p>
                </div>
                <div className="container-valor">
                  <p>Reforço:</p>
                </div>
                <div className="container-valor">
                  <p>Retirada:</p>
                </div>
                <div className="container-valor">
                  <p>Total:</p>
                </div>
              </div>
              <div>
                <div className="container-valor">
                   <p>
                   R$:
                    {abertura.toLocaleString("pt-BR", { 
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                    </p>
                </div>
                <div className="container-valor">
                  <p>
                    R$:
                    {valores.credito.toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>
                <div className="container-valor">
                  <p>
                    R$:
                    {valores.debito.toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>
                <div className="container-valor">
                  <p>
                    R$:
                    {dinheiroFinal.toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>
                <div className="container-valor">
                  <p>
                    R$:
                    {valores.pix.toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>
                <div className="container-valor">
                  <p>R$
                    {valores.reforco.toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                  
                </div>
                <div className="container-valor">
                  <p>R$
                    {valores.retirada.toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>
                <div className="container-valor">
                  <p>
                    R$:
                    {total.toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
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
