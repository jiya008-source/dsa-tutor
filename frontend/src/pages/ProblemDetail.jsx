import { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Editor from '@monaco-editor/react';
import { AppContext } from '../context/AppContext.jsx';

const LANGUAGE_CONFIG = {
  python: { monacoId: 'python', starter: '# Write your solution here\n' },
  javascript: { monacoId: 'javascript', starter: '// Write your solution here\n' },
  cpp: { monacoId: 'cpp', starter: '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}\n' },
};

const ProblemDetail = () => {
  const { slug } = useParams();
  const { backendUrl, token } = useContext(AppContext);

  const [problem, setProblem] = useState(null);
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState(LANGUAGE_CONFIG.python.starter);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchProblem = async () => {
      const { data } = await axios.get(`${backendUrl}/api/problems/${slug}`);
      if (data.success) setProblem(data.problem);
    };
    fetchProblem();
  }, [slug, backendUrl]);

  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage);
    setCode(LANGUAGE_CONFIG[newLanguage].starter);
  };

  const handleSubmit = async () => {
    if (!token) return setResult({ error: 'Log in to submit' });
    setSubmitting(true);
    setResult(null);
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/submissions/submit`,
        { problemId: problem._id, language, code },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setResult(data.submission);
    } catch (err) {
      setResult({ error: err.response?.data?.message || err.message });
    } finally {
      setSubmitting(false);
    }
  };

  if (!problem) return <p>Loading...</p>;

  return (
    <div className="problem-detail">
      <h2>{problem.title}</h2>
      <span className={`difficulty ${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span>
      <p className="statement">{problem.statement}</p>
      {problem.constraints && <p className="constraints">Constraints: {problem.constraints}</p>}

      <div className="editor-section">
        <select value={language} onChange={(e) => handleLanguageChange(e.target.value)}>
          <option value="python">Python</option>
          <option value="javascript">JavaScript</option>
          <option value="cpp">C++</option>
        </select>

        <div className="monaco-wrapper">
          <Editor
            height="400px"
            language={LANGUAGE_CONFIG[language].monacoId}
            value={code}
            onChange={(value) => setCode(value ?? '')}
            theme="vs-dark"
            options={{
              fontSize: 14,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 4,
            }}
          />
        </div>

        <button onClick={handleSubmit} disabled={submitting}>
          {submitting ? 'Running...' : 'Submit'}
        </button>
      </div>

      {result && (
        <div className={`result ${result.verdict === 'Accepted' ? 'accepted' : 'failed'}`}>
          {result.error ? (
            <p>{result.error}</p>
          ) : (
            <>
              <h3 className="verdict-stamp">{result.verdict}</h3>
              {result.aiAnalysis && (
                <div className="ai-analysis">
                  <strong>Feedback:</strong>
                  <p>{result.aiAnalysis}</p>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ProblemDetail;