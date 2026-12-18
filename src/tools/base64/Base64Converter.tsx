import { useState } from 'react';

import EditorPanel from '../../components/EditorPanel';

import {
  encodeBase64,
  decodeBase64,
} from './base64.utils';

export default function Base64Converter() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>(
    'encode'
  );

  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');

  let output = '';
  let error = '';

  if (input.length > 0) {
    try {
      output =
        mode === 'encode'
          ? encodeBase64(input)
          : decodeBase64(input);
    } catch {
      error = 'Invalid Base64 or UTF-8 input.';
    }
  }

  function resetFeedback() {
    setCopied(false);
    setCopyError('');
  }

  function handleInput(value: string) {
    setInput(value);
    resetFeedback();
  }

  function handleMode(value: 'encode' | 'decode') {
    setMode(value);
    resetFeedback();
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
    <div className="tool-workspace">
      <div className="tool-toolbar">
        <button
          className={`btn ${
            mode === 'encode' ? 'btn-primary' : ''
          }`}
          onClick={() => handleMode('encode')}
        >
          Encode
        </button>

        <button
          className={`btn ${
            mode === 'decode' ? 'btn-primary' : ''
          }`}
          onClick={() => handleMode('decode')}
        >
          Decode
        </button>
      </div>

      {(error || copyError) && (
        <div className="tool-error" role="alert">
          {error || copyError}
        </div>
      )}

      <div className="editor-grid">
        <EditorPanel
          id="base64-input"
          title={
            mode === 'encode'
              ? 'Plain Text'
              : 'Base64 Input'
          }
          value={input}
          placeholder="Enter your input..."
          onChange={handleInput}
          actionLabel="Clear"
          onAction={handleClear}
        />

        <EditorPanel
          id="base64-output"
          title={
            mode === 'encode'
              ? 'Base64 Output'
              : 'Decoded Text'
          }
          value={output}
          placeholder="Result will appear here..."
          readOnly
          actionLabel={copied ? 'Copied!' : 'Copy'}
          actionDisabled={!output}
          onAction={handleCopy}
        />
      </div>

      <div className="converter-status">
        {error
          ? 'Conversion failed'
          : !input.length
            ? 'Waiting for input'
            : 'Conversion successful'}
      </div>
    </div>
  );
}