import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Programs from './pages/Programs';
import Agreements from './pages/Agreements';
import Evaluations from './pages/Evaluations';
import GamingArena from './pages/GamingArena';
import Selection from './pages/Selection';
import RoomReassignment from './pages/RoomReassignment';
import Surveys from './pages/Surveys';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/programs" element={<Programs />} />
            <Route path="/agreements" element={<Agreements />} />
            <Route path="/evaluations" element={<Evaluations />} />
            <Route path="/gaming-arena" element={<GamingArena />} />
            <Route path="/selection" element={<Selection />} />
            <Route path="/room-reassignment" element={<RoomReassignment />} />
            <Route path="/surveys" element={<Surveys />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
