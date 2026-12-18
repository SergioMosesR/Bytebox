import { useState } from 'react';

import { convertData } from './converter.utils';
import type { DataFormat } from './converter.utils';

const formats = [
  { value: 'json', label: 'JSON' },
  { value: 'csv', label: 'CSV' },
  { value: 'yaml', label: 'YAML' },
  { value: 'text', label: 'Plain Text' },
];

export default function JsonFormatter() {
  const [input, setInput] = useState('');
  const [from, setFrom] = useState<DataFormat>('json');
  const [to, setTo] = useState<DataFormat>('csv');
  const [indent, setIndent] = useState(2);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');

  let output = '';
  let error = '';

  try {
    output = convertData(input, from, to, indent);
  } catch (err) {
    error = err instanceof Error
      ? err.message
      : 'Conversion failed.';
  }

  function resetFeedback() {
    setCopied(false);
    setCopyError('');
  }

  function handleClear() {
    setInput('');
    resetFeedback();
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setCopyError('');
    } catch {
      setCopied(false);
      setCopyError('Failed to copy output.');
    }
  }

  return (
    <div className="json-formatter">
      <div className="tool-toolbar">
        <div className="format-field">
          <label htmlFor="from-format">From</label>

          <select
            id="from-format"
            className="tool-select"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value as DataFormat);
              resetFeedback();
            }}
          >
            {formats.map((format) => (
              <option
                key={format.value}
                value={format.value}
              >
                {format.label}
              </option>
            ))}
          </select>
        </div>

        <span className="converter-arrow">→</span>

        <div className="format-field">
          <label htmlFor="to-format">To</label>

          <select
            id="to-format"
            className="tool-select"
            value={to}
            onChange={(e) => {
              setTo(e.target.value as DataFormat);
              resetFeedback();
            }}
          >
            {formats.map((format) => (
              <option
                key={format.value}
                value={format.value}
              >
                {format.label}
              </option>
            ))}
          </select>
        </div>

        {to === 'json' && (
          <div className="format-field">
            <label htmlFor="indentation">
              Indentation
            </label>

            <select
              id="indentation"
              className="tool-select"
              value={indent}
              onChange={(e) => {
                setIndent(Number(e.target.value));
                resetFeedback();
              }}
            >
              <option value={2}>2 Spaces</option>
              <option value={4}>4 Spaces</option>
              <option value={0}>Minify</option>
            </select>
          </div>
        )}
      </div>

      {(error || copyError) && (
        <div className="tool-error" role="alert">
          {error || copyError}
        </div>
      )}

      <div className="editor-grid">
        <div className="editor-panel">
          <div className="editor-header">
            <label htmlFor="converter-input">
              Input · {from.toUpperCase()}
            </label>

            <button
              className="btn btn-small"
              onClick={handleClear}
            >
              Clear
            </button>
          </div>

          <textarea
            id="converter-input"
            className="code-editor"
            placeholder={`Paste your ${from.toUpperCase()} here...`}
            value={input}
            spellCheck={false}
            onChange={(e) => {
              setInput(e.target.value);
              resetFeedback();
            }}
          />
        </div>

        <div className="editor-panel">
          <div className="editor-header">
            <label htmlFor="converter-output">
              Output · {to.toUpperCase()}
            </label>

            <button
              className="btn btn-small"
              disabled={!output}
              onClick={handleCopy}
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>

          <textarea
            id="converter-output"
            className="code-editor"
            placeholder="Result will appear here..."
            value={output}
            spellCheck={false}
            readOnly
          />
        </div>
      </div>

      {from === 'json' && to === 'csv' && (
        <p className="converter-note">
          If the root object contains exactly one array,
          that array is used as CSV rows.
          Other root fields are excluded.
        </p>
      )}

      <div className="converter-status">
        {error
          ? 'Conversion failed'
          : !input.trim()
            ? 'Waiting for input'
            : 'Conversion successful'}
      </div>
    </div>
  );
}