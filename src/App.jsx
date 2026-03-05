import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./assets/pages/Funcionarios/Home";

import Pedidos from "./assets/pages/Funcionarios/comanda/Pedidos";

import Comandas from "./assets/pages/Funcionarios/controle-caixa/Comandas";

import Abertura from "./assets/pages/Funcionarios/controle-caixa/Abertura";

import Movimentacao from "./assets/pages/Funcionarios/controle-caixa/Movimentacao";

import Fechamento from "./assets/pages/Funcionarios/controle-caixa/Fechamento";

import Relatorio from "./assets/pages/Funcionarios/controle-caixa/Relatorio";

import Estoque from "./assets/pages/Funcionarios/estoque/Estoque";

import useWallpaper from "./assets/pages/Funcionarios/Wallpaper";

import SplashScreen from "./assets/pages/Funcionarios/SplashScreen";

import "./App.css";

const VISIBLE_DURATION = 3000;

const SLIDE_DURATION = 1500;

function App() {
  const [showSplash, setShowSplash] = useState(true);

  const [isSliding, setIsSliding] = useState(false);

  useEffect(() => {
    const timerStartSlide = setTimeout(() => {
      setIsSliding(true);
    }, VISIBLE_DURATION);

    const timerHide = setTimeout(() => {
      setShowSplash(false);
    }, VISIBLE_DURATION + SLIDE_DURATION);

    return () => {
      clearTimeout(timerStartSlide);

      clearTimeout(timerHide);
    };
  }, []);

  const { wallpaperDataUrl } = useWallpaper();

  const appStyle = wallpaperDataUrl
    ? { backgroundImage: `url(${wallpaperDataUrl})` }
    : {};

  if (showSplash) {
    return (
      <SplashScreen
        imageUrl={"/assets/image/splash.jpg"}
        slogan="Seu Slogan Aqui"
        isSliding={isSliding}
      />
    );
  }

  return (
    <div className="app">
      <BrowserRouter>
        <div className="app-container" style={appStyle}>
          <Routes>
            <Route path="/" element={<Home />} />

            <Route path="/pedidos" element={<Pedidos />} />

            <Route path="/comandas" element={<Comandas />} />

            <Route path="/abertura_caixa" element={<Abertura />} />

            <Route path="/movimentacao_caixa" element={<Movimentacao />} />

            <Route path="/fechamento_caixa" element={<Fechamento />} />

            <Route path="/relatorio_caixa" element={<Relatorio />} />

            <Route path="/estoque" element={<Estoque />} />
          </Routes>
        </div>
      </BrowserRouter>
    </div>
  );
}

export default App;
