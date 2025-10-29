import './App.css';
import Produtos from './pages/products/Produtos';
import Home from './pages/home/Home';
import Vendas from './pages/vendas/Vendas';
import Relatorios from './pages/relatorios/Relatorios';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';

const App = () => {
  return (

      <Router>
          <Routes>
              <Route path="/" element={<Home />} /> 
              <Route path="/vendas" element={<Vendas />} /> 
              <Route path="/produtos" element={<Produtos />} /> 
              <Route path="/relatorios" element={<Relatorios />} /> 
          </Routes>
      </Router>
  );
};

export default App;
