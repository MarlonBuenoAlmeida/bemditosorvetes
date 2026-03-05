import Logo from "../../image/splash.jpg";
import Dino from "../../image/bemditologo.jpg";
import "./Titulo.css";

export default function titulo() {
  return (
    <div>
      <div>
        <div className="container-titulo">
          <div className="container-icon-titulo">
            <img className="img-logo" src={Logo} />
          </div>
          <div className="container-titulo-bemdito">
            <h1>Bem dito sorvetes</h1>
          </div>
          <div className="container-icon-titulo">
            <img className="img-logo" src={Dino} />
          </div>
        </div>
      </div>
    </div>
  );
}
