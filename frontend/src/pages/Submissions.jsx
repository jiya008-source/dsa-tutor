import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AppContext } from '../context/AppContext.jsx';

const Submissions = () => {
  const { backendUrl, token } = useContext(AppContext);
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!token) return;
      const { data } = await axios.get(`${backendUrl}/api/submissions/history`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (data.success) setSubmissions(data.submissions);
    };
    fetchHistory();
  }, [backendUrl, token]);

  if (!token) return <p>Log in to see your submission history.</p>;

  return (
    <div className="submissions-page">
      <h2>My submissions</h2>
      <table>
        <thead>
          <tr><th>Problem</th><th>Language</th><th>Verdict</th><th>Date</th></tr>
        </thead>
        <tbody>
          {submissions.map((s) => (
            <tr key={s._id}>
              <td>{s.problemId?.title}</td>
              <td>{s.language}</td>
              <td className={s.verdict === 'Accepted' ? 'accepted' : 'failed'}>{s.verdict}</td>
              <td>{new Date(s.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Submissions;
