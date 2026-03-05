import { BrowserRouter, Routes, Route } from "react-router";
import { AuthProvider } from '../backend/users/AuthContext';
import ProtectedRoute from '../backend/users/ProtectedRoute';
import Login from './assets/pages/Login/Login';
import Home from "./assets/pages/Funcionarios/Home";
import Pedidos from "./assets/pages/Funcionarios/Pedidos";

import './App.css';


function App() {
  return (
    <div className="app">
      <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={
          <ProtectedRoute perfisPermitidos={['admin', 'ilimitado']}>
            <Home/>
            <Pedidos/>
          </ProtectedRoute>} />
          <Route path="/funcionarios" element={
          <ProtectedRoute perfisPermitidos={['admin', 'ilimitado', 'limitado']}>
            <Home/>
            <Pedidos/>
          </ProtectedRoute>} />
          
        </Routes>
      </AuthProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
