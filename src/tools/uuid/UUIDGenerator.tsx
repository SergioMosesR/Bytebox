import { useState } from 'react';

import EditorPanel from '../../components/EditorPanel';
import { generateUUIDs } from './uuid.utils';

export default function UUIDGenerator() {
  const [count, setCount] = useState('1');
  const [uuids, setUuids] = useState<string[]>([]);

  const [letterCase, setLetterCase] = useState<
    'lowercase' | 'uppercase'
  >('lowercase');

  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const quantity = Number(count);

  const isValidQuantity =
    Number.isInteger(quantity) &&
    quantity >= 1 &&
    quantity <= 1000;

  const output = uuids
    .map((uuid) =>
      letterCase === 'uppercase'
        ? uuid.toUpperCase()
        : uuid.toLowerCase()
    )
    .join('\n');

  function handleGenerate() {
    try {
      setUuids(generateUUIDs(quantity));
      setError('');
      setCopied(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to generate UUID.'
      );
    }
  }

  function handleClear() {
    setUuids([]);
    setError('');
    setCopied(false);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setError('');
    } catch {
      setCopied(false);
      setError('Failed to copy UUIDs.');
    }
  }

  return (
    <div className="tool-workspace">
      <div className="tool-toolbar uuid-toolbar">
        <div className="format-field">
          <label htmlFor="uuid-count">
            Quantity
          </label>

          <input
            id="uuid-count"
            className="tool-input"
            type="number"
            min={1}
            max={1000}
            value={count}
            onChange={(e) => {
              setCount(e.target.value);
              setError('');
            }}
          />
        </div>

        <div className="format-field">
          <label htmlFor="uuid-case">
            Letter Case
          </label>

          <select
            id="uuid-case"
            className="tool-select"
            value={letterCase}
            onChange={(e) => {
              setLetterCase(
                e.target.value as
                  | 'lowercase'
                  | 'uppercase'
              );

              setCopied(false);
              setError('');
            }}
          >
            <option value="lowercase">
              Lowercase
            </option>

            <option value="uppercase">
              Uppercase
            </option>
          </select>
        </div>

        <button
          className="btn btn-primary"
          onClick={handleGenerate}
          disabled={!isValidQuantity}
        >
          Generate
        </button>

        <button
          className="btn"
          onClick={handleClear}
          disabled={!uuids.length}
        >
          Clear
        </button>
      </div>

      {!isValidQuantity && (
        <div className="tool-error" role="alert">
          Quantity must be between 1 and 1000.
        </div>
      )}

      {error && (
        <div className="tool-error" role="alert">
          {error}
        </div>
      )}

      <EditorPanel
        id="uuid-output"
        title={`Generated UUIDs (${uuids.length})`}
        value={output}
        placeholder="Generated UUIDs will appear here..."
        readOnly
        actionLabel={copied ? 'Copied!' : 'Copy All'}
        actionDisabled={!output}
        onAction={handleCopy}
      />

      <div className="converter-status">
        {uuids.length > 0
          ? `${uuids.length} UUID v4 generated`
          : 'Ready to generate'}
      </div>
    </div>
  );
}