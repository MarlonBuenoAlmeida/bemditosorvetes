import { useEffect, useState } from "react";
import { Link } from "react-router";

import Head from "../Head";
import Titulo from "../Titulo";
import "./Caixa.css";
import "./Relatorio.css";

export default function Relatorio() {
    const getLocalTodayString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
    };

    const [dataInicio, setDataInicio] = useState(getLocalTodayString());
    const [dataFim, setDataFim] = useState(getLocalTodayString());
    const [movimentacoes, setMovimentacoes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filtroAtivo, setFiltroAtivo] = useState('Todos');

    const getMovimentoClass = (tipo) => {
        switch (tipo) {
            case 'Vendas do Dia':
                return 'comanda_relatorio';
            case 'Reforco':
                return 'reforco_relatorio';
            case 'Retirada':
                return 'retirada_relatorio';
            case 'Abertura':
                return 'abertura_relatorio';
            default:
                return '';
        }
    };

    const buscarRelatorio = () => {
    setLoading(true);
    const url = `http://localhost:3001/api/relatorio_movimentacao?dataInicio=${dataInicio}&dataFim=${dataFim}`;

    fetch(url)
        .then(res => {
            if (!res.ok) {
                throw new Error(`Erro HTTP! Status: ${res.status}`);
            }
            return res.json();
        })
        .then(data => {
            setMovimentacoes(data);
            setLoading(false);
        })
        .catch(err => {
            console.error("Erro ao carregar dados do relatório:", err);
            window.alert("Erro ao buscar relatório. Verifique o console para detalhes.");
            setMovimentacoes([]);
            setLoading(false);
        });
};

    const handleFiltroClick = (tipo) => {
        setFiltroAtivo(prevTipo => prevTipo === tipo ? 'Todos' : tipo);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'dataInicio') {
            setDataInicio(value);
        } else {
            setDataFim(value);
        }
    };

    const calcularTotais = () => {
        const arrayMov = Array.isArray(movimentacoes) ? movimentacoes : [];
        
        return arrayMov.reduce((acc, mov) => {
            acc.abertura += parseFloat(mov.abertura || 0);
            acc.credito += parseFloat(mov.credito || 0);
            acc.debito += parseFloat(mov.debito || 0);
            acc.dinheiro += parseFloat(mov.dinheiro || 0);
            acc.pix += parseFloat(mov.pix || 0);
            acc.reforco += parseFloat(mov.reforco || 0);
            acc.retirada += parseFloat(mov.retirada || 0);

            acc.totalGeral += parseFloat(mov.total || 0);

            return acc;
        }, {
            abertura: 0,
            credito: 0,
            debito: 0,
            dinheiro: 0,
            pix: 0,
            reforco: 0,
            retirada: 0,
            totalGeral: 0,
        });
    };

    const totais = calcularTotais();

    const movimentosFiltrados = movimentacoes.filter(mov => {
        if (filtroAtivo === 'Todos') {
            return true;
        }
        return mov.tipo_registro === filtroAtivo;
    });

    useEffect(() => {
        buscarRelatorio();
    }, []); 

    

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
            <div className="container-relatorio-todo">
                <div className="container-relatorio">
                    <div className="container-data-relatorio">
                        <h2>Relatório de Movimentações de Caixa</h2>
                        <div className="container-legendas">
                            <button 
                                className={`legenda-abertura ${filtroAtivo === 'Abertura' ? 'active-filter' : ''}`}
                                onClick={() => handleFiltroClick('Abertura')}
                            >
                                Abertura
                            </button>
                            <button 
                                className={`legenda-reforco ${filtroAtivo === 'Reforco' ? 'active-filter' : ''}`}
                                onClick={() => handleFiltroClick('Reforco')}
                            >
                                Reforço
                            </button>
                            <button 
                                className={`legenda-retirada ${filtroAtivo === 'Retirada' ? 'active-filter' : ''}`}
                                onClick={() => handleFiltroClick('Retirada')}
                            >
                                Retirada
                            </button>
                            <button 
                                className={`legenda-comanda ${filtroAtivo === 'Vendas do Dia' ? 'active-filter' : ''}`}
                                onClick={() => handleFiltroClick('Vendas do Dia')}
                            >
                                Comandas
                            </button>
                        </div>
                        <div className="filtros">
                            <label>
                                De:
                                <input type="date" name="dataInicio" value={dataInicio} onChange={handleChange} />
                            </label>
                            <label>
                                Até:
                                <input type="date" name="dataFim" value={dataFim} onChange={handleChange} />
                            </label>
                            <button onClick={buscarRelatorio} disabled={loading}>
                                {loading ? 'Buscando...' : 'Filtrar'}
                            </button>
                        </div>
                    </div>
                
                    <div className="tabela-movimentacoes">
                            <div className="container-titulos-relatorio">
                                <div className="titulos-relatorio" >
                                    <p>Data/Hora</p>
                                </div>
                                <div className="titulos-relatorio-valores">
                                    <p>Abertura</p>
                                </div>
                                <div className="titulos-relatorio-valores">    
                                    <p>Credito</p>
                                </div>
                                <div className="titulos-relatorio-valores">    
                                    <p>Debito</p>
                                </div>
                                <div className="titulos-relatorio-valores">    
                                    <p>Dinheiro</p>
                                </div>
                                <div className="titulos-relatorio-valores">    
                                    <p>Pix</p>
                                </div>
                                <div className="titulos-relatorio-valores">    
                                    <p>Reforço</p>
                                </div>
                                <div className="titulos-relatorio">    
                                    <p>Desc. Reforco</p>
                                </div> 
                                <div className="titulos-relatorio-valores">   
                                    <p>Retirada</p>
                                </div> 
                                <div className="titulos-relatorio">   
                                    <p>Desc. Retirada</p>
                                </div> 
                                <div className="titulos-relatorio-valores">  
                                    <p>Total</p>
                                </div>    
                            </div>
                            <div className="container-info-relatorio">
                            {movimentosFiltrados.length > 0 ? (
                                [...movimentosFiltrados].reverse().map(mov => (
                                    <div key={mov.id} className={`container-info-relatorio-ind ${getMovimentoClass(mov.tipo_registro)}`}>
                                        <div className="infos-ind-relatorio" >
                                            <p>{mov.data_formatada}</p>
                                        </div>
                                        <div className="infos-ind-relatorio-valores" >
                                            <p>R$ {parseFloat(mov.abertura).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                        </div>
                                        <div className="infos-ind-relatorio-valores">
                                            <p>R$ {parseFloat(mov.credito).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                        </div> 
                                        <div className="infos-ind-relatorio-valores">   
                                            <p>R$ {parseFloat(mov.debito).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                        </div>  
                                        <div className="infos-ind-relatorio-valores"> 
                                            <p>R$ {parseFloat(mov.dinheiro).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                        </div>
                                        <div className="infos-ind-relatorio-valores">    
                                            <p>R$ {parseFloat(mov.pix).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                        </div>
                                        <div className="infos-ind-relatorio-valores">    
                                            <p>R$ {parseFloat(mov.reforco).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                        </div>
                                        <div className="infos-ind-relatorio">    
                                            <p>{mov.desc_reforco}</p>
                                        </div>
                                        <div className="infos-ind-relatorio-valores">    
                                            <p>R$ {parseFloat(mov.retirada).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                        </div>
                                        <div className="infos-ind-relatorio">    
                                            <p>{mov.desc_retirada}</p>
                                        </div>
                                        <div className="infos-ind-relatorio-valores">    
                                            <p>R$ {parseFloat(mov.total).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                        </div>    
                                    </div>
                                ))
                            ) : (
                                    <span colSpan="4">Nenhuma movimentação encontrada no período.</span>
                            )}
                            {movimentacoes.length > 0 && (
                            <div className='container-info-relatorio-ind' >
                                <div className="infos-ind-relatorio-total" >
                                    <p>TOTAL:</p>
                                </div>
                                <div className="infos-ind-relatorio-valores-total" >
                                    <p>R$ {totais.abertura.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                </div>
                                <div className="infos-ind-relatorio-valores-total" >    
                                    <p>R$ {totais.credito.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                </div> 
                                <div className="infos-ind-relatorio-valores-total" >   
                                    <p>R$ {totais.debito.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                </div>    
                                <div className="infos-ind-relatorio-valores-total" >    
                                    <p>R$ {totais.dinheiro.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                </div>
                                <div className="infos-ind-relatorio-valores-total" >    
                                    <p>R$ {totais.pix.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                </div>
                                <div className="infos-ind-relatorio-valores-total" >    
                                    <p>R$ {totais.reforco.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                </div>    
                                <div className="infos-ind-relatorio-total" >    
                                    <p> - </p> 
                                </div>
                                <div className="infos-ind-relatorio-valores-total" >    
                                    <p>R$ {totais.retirada.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                </div>
                                <div className="infos-ind-relatorio-total" >    
                                    <p> - </p>
                                </div>
                                <div className="infos-ind-relatorio-valores-total" >    
                                    <p>R$ {totais.totalGeral.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                                </div>    
                            </div>
                            )}
                            </div>
                    </div>
                </div>
            </div>
        </div>
    );
}