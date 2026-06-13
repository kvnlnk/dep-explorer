import { useState } from 'react';

interface InputPanelProps {
  onParse: (json: string) => void;
  onFetchUrl: (url: string) => void;
  loading: boolean;
  error: string | null;
}

const DEFAULT_PACKAGE = JSON.stringify({
  name: 'my-app',
  version: '1.0.0',
  dependencies: {
    react: '^18.2.0',
    'react-dom': '^18.2.0',
    express: '^4.18.2',
    lodash: '^4.17.21',
    axios: '^1.5.0',
    moment: '^2.29.4',
    chalk: '^5.3.0',
  },
  devDependencies: {
    typescript: '^5.3.0',
    vite: '^5.0.0',
    eslint: '^8.50.0',
    prettier: '^3.1.0',
  },
}, null, 2);

export default function InputPanel({ onParse, onFetchUrl, loading, error }: InputPanelProps) {
  const [jsonText, setJsonText] = useState(DEFAULT_PACKAGE);
  const [urlInput, setUrlInput] = useState('');
  const [useUrl, setUseUrl] = useState(false);

  const handleSubmit = () => {
    if (useUrl) {
      onFetchUrl(urlInput);
    } else {
      onParse(jsonText);
    }
  };

  return (
    <div className="input-panel">
      <div className="input-tabs">
        <button
          className={`tab-btn ${!useUrl ? 'active' : ''}`}
          onClick={() => setUseUrl(false)}
        >
          Paste JSON
        </button>
        <button
          className={`tab-btn ${useUrl ? 'active' : ''}`}
          onClick={() => setUseUrl(true)}
        >
          GitHub URL
        </button>
      </div>

      {useUrl ? (
        <div className="url-input-group">
          <input
            type="text"
            placeholder="github:user/repo or https://github.com/user/repo/blob/main/package.json"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="url-input"
          />
        </div>
      ) : (
        <textarea
          className="json-input"
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          spellCheck={false}
        />
      )}

      <button
        className="parse-btn"
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading ? 'Loading...' : 'Visualize Graph'}
      </button>

      {error && <div className="error-msg">{error}</div>}
    </div>
  );
}
