import React, { useState, useEffect } from 'react';
import { Link } from "react-router";
import "./Home.css";
import Head from "./Head";
import Titulo from "./Titulo";
/*IMAGENS IMPORTADAS*/
import Massas from "../../image/bolas.jpg";
import Calculadora from "../../image/calculadora.png";
import Estoque from "../../image/estoque.jpg";

const WALLPAPER_KEY = "user_wallpaper_dataurl";

export default function Home() {
  const [wallpaperDataUrl, setWallpaperDataUrl] = useState('');

  useEffect(() => {
        const savedUrl = localStorage.getItem(WALLPAPER_KEY);
        if (savedUrl) {
            setWallpaperDataUrl(savedUrl);
        }
    }, []);

  const handleFileChange = (event) => {
        const file = event.target.files[0];
        
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const dataUrl = e.target.result;
                setWallpaperDataUrl(dataUrl);
                localStorage.setItem(WALLPAPER_KEY, dataUrl);
                alert("Wallpaper salvo com sucesso!");
            };
            reader.onerror = () => {
                alert("Erro ao ler o arquivo.");
            };
            reader.readAsDataURL(file);
        }
    };

  return (
    <div>
      <div>
        <Titulo />
      </div>
      <div>
        <Head />
      </div>
      <div className="wallpaper-config-container">
        <label className="wallpaper-custom-button">
         Escolher Imagem:
         <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
             className="hidden-input-file"/>
        </label>
      </div>
      <div className="container-home-all-body">
        <div className="container-home-body">
          <div className="container-img-home">
            <div className="container-img-grupo">
              <div className="container-icon-home">
                <Link to="/pedidos" className="link-home">
                  <img
                    className="container-img"
                    src={Massas}
                    width={100}
                    height={100}
                  />
                  <h3>Pedidos</h3>
                </Link>
              </div>
              <div className="container-icon-home">
                <Link to="/abertura_caixa" className="link-home">
                  <img
                    className="container-img"
                    src={Calculadora}
                    width={100}
                    height={100}
                  />
                  <h3>Caixa</h3>
                </Link>
              </div>
              <div className="container-icon-home">
                <Link to="/estoque" className="link-home">
                  <img
                    className="container-img"
                    src={Estoque}
                    width={100}
                    height={100}
                  />
                  <h3>Estoque</h3>
                </Link>
              </div>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
}
