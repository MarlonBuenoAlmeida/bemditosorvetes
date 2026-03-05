import { useState } from "react";
import "./Head.css";
import { Link } from "react-router";
import { TfiMenu } from "react-icons/tfi";
import { RxCross2 } from "react-icons/rx";

export default function Head() {
  const [mostrarmenu, setMostrarMenu] = useState(true);

  const BotaoMenu = () => {
    setMostrarMenu(!mostrarmenu);
  };
  return (
    <div className="container-head-todo">
      <div className="botao-menu">
        <a onClick={BotaoMenu}>
          {mostrarmenu ? <RxCross2 /> : <TfiMenu />}
          Menu
        </a>
      </div>

      <div className={`container-head ${mostrarmenu ? "" : "open"}`}>
        <div className="div-p-head">
          <Link className="link" to="/">
            <p className="p-head">Home</p>
          </Link>
        </div>
        <div className="div-p-head">
          <Link className="link" to="/pedidos">
            <p className="p-head">Pedidos</p>
          </Link>
        </div>
        <div className="div-p-head">
          <Link className="link" to="/comandas">
            <p className="p-head">Comandas</p>
          </Link>
        </div>
        <div className="div-p-head">
          <Link className="link" to="/abertura_caixa">
            <p className="p-head">Caixa</p>
          </Link>
        </div>
        <div className="div-p-head">
          <Link className="link" to="/estoque">
            <p className="p-head">Estoque</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
