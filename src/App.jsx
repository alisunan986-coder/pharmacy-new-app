import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Medicines from './pages/Medicines.jsx';
import Sales from './pages/Sales.jsx';
import { DarkModeProvider } from './context/DarkModeContext.jsx';

const App = () => {
  return (
    <DarkModeProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />
          <div className="app-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/medicines" element={<Medicines />} />
              <Route path="/sales" element={<Sales />} />
            </Routes>
          </div>
        </div>
      </BrowserRouter>
    </DarkModeProvider>
  );
};

export default App;


