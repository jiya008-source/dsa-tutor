import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Login from './pages/Login.jsx';
import Problems from './pages/Problems.jsx';
import ProblemDetail from './pages/ProblemDetail.jsx';
import Submissions from './pages/Submissions.jsx';

const App = () => {
  return (
    <div className="app">
      <Navbar />
      <Routes>
        <Route path="/" element={<Problems />} />
        <Route path="/login" element={<Login />} />
        <Route path="/problems/:slug" element={<ProblemDetail />} />
        <Route path="/submissions" element={<Submissions />} />
      </Routes>
    </div>
  );
};

export default App;
