import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AppContext } from '../context/AppContext.jsx';

const Problems = () => {
  const { problems } = useContext(AppContext);

  return (
    <div className="problems-page">
      <h2>Problems</h2>
      <table>
        <thead>
          <tr><th>Title</th><th>Difficulty</th><th>Tags</th></tr>
        </thead>
        <tbody>
          {problems.map((p) => (
            <tr key={p._id} className={`row-${p.difficulty.toLowerCase()}`}>
              <td><Link to={`/problems/${p.slug}`}>{p.title}</Link></td>
              <td className={`difficulty ${p.difficulty.toLowerCase()}`}>{p.difficulty}</td>
              <td>{p.tags?.join(', ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Problems;
