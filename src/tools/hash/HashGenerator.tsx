import { useState, useEffect } from 'react';

import EditorPanel from '../../components/EditorPanel';
import BcryptGenerator from './BcryptGenerator';

import { generateHash } from './hash.utils';
import type { HashAlgorithm } from './hash.utils';

const algorithms: HashAlgorithm[] = [
  'MD5',
  'SHA-1',
  'SHA-256',
  'SHA-384',
  'SHA-512',
];

const hashLengths: Record<HashAlgorithm, number> = {
  MD5: 32,
  'SHA-1': 40,
  'SHA-256': 64,
  'SHA-384': 96,
  'SHA-512': 128,
};

interface HashResult {
  input: string;
  algorithm: HashAlgorithm;
  output: string;
  error: string;
}

/* =========================
   Digest Generator
========================= */

function DigestGenerator() {
  const [mode, setMode] = useState<
    'generate' | 'verify'
  >('generate');

  const [input, setInput] = useState('');
  const [expectedHash, setExpectedHash] = useState('');

  const [algorithm, setAlgorithm] =
    useState<HashAlgorithm>('SHA-256');

  const [letterCase, setLetterCase] = useState<
    'lowercase' | 'uppercase'
  >('lowercase');

  const [result, setResult] =
    useState<HashResult | null>(null);

  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');

  /* =========================
     Generate Hash
  ========================= */

  useEffect(() => {
    if (!input.length) {
      return;
    }

    let cancelled = false;

    async function processHash() {
      try {
        const hash = await generateHash(
          input,
          algorithm
        );

        if (!cancelled) {
          setResult({
            input,
            algorithm,
            output: hash,
            error: '',
          });
        }
      } catch {
        if (!cancelled) {
          setResult({
            input,
            algorithm,
            output: '',
            error: 'Failed to generate hash.',
          });
        }
      }
    }

    processHash();

    return () => {
      cancelled = true;
    };
  }, [input, algorithm]);

  /* =========================
     Current Result
  ========================= */

  const currentResult =
    result?.input === input &&
    result?.algorithm === algorithm
      ? result
      : null;

  const rawOutput = currentResult?.output ?? '';
  const error = currentResult?.error ?? '';

  const loading =
    input.length > 0 && !currentResult;

  const output =
    letterCase === 'uppercase'
      ? rawOutput.toUpperCase()
      : rawOutput.toLowerCase();

  /* =========================
     Hash Verification
  ========================= */

  const normalizedHash = expectedHash
    .trim()
    .toLowerCase();

  const isValidHash =
    /^[a-f0-9]+$/.test(normalizedHash) &&
    normalizedHash.length === hashLengths[algorithm];

  const canVerify =
    mode === 'verify' &&
    !loading &&
    !error &&
    !!rawOutput &&
    isValidHash;

  const isMatch =
    canVerify &&
    rawOutput.toLowerCase() === normalizedHash;

  /* =========================
     Event Handlers
  ========================= */

  function resetFeedback() {
    setCopied(false);
    setCopyError('');
  }

  function handleClear() {
    setInput('');
    setResult(null);
    setExpectedHash('');
    resetFeedback();
  }

  function handleMode(
    value: 'generate' | 'verify'
  ) {
    setMode(value);
    resetFeedback();
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(output);

      setCopied(true);
      setCopyError('');
    } catch {
      setCopied(false);
      setCopyError('Failed to copy hash.');
    }
  }

  return (
    <div className="tool-workspace hash-workspace">

      {/* Generate / Verify Mode */}

      <div className="tool-toolbar">
        <button
          className={`btn ${
            mode === 'generate'
              ? 'btn-primary'
              : ''
          }`}
          aria-pressed={mode === 'generate'}
          onClick={() => handleMode('generate')}
        >
          Generate
        </button>

        <button
          className={`btn ${
            mode === 'verify'
              ? 'btn-primary'
              : ''
          }`}
          aria-pressed={mode === 'verify'}
          onClick={() => handleMode('verify')}
        >
          Verify
        </button>
      </div>

      {/* Algorithm Configuration */}

      <div className="tool-toolbar hash-toolbar">
        <div className="format-field">
          <label htmlFor="hash-algorithm">
            Algorithm
          </label>

          <select
            id="hash-algorithm"
            className="tool-select"
            value={algorithm}
            onChange={(e) => {
              setAlgorithm(
                e.target.value as HashAlgorithm
              );

              resetFeedback();
            }}
          >
            {algorithms.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="format-field">
          <label htmlFor="hash-case">
            Letter Case
          </label>

          <select
            id="hash-case"
            className="tool-select"
            value={letterCase}
            onChange={(e) => {
              setLetterCase(
                e.target.value as
                  | 'lowercase'
                  | 'uppercase'
              );

              resetFeedback();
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
      </div>

      {/* Security Warning */}

      {(algorithm === 'MD5' ||
        algorithm === 'SHA-1') && (
        <div className="tool-warning">
          This algorithm is considered insecure
          for cryptographic security purposes.
          Use it only for legacy compatibility.
        </div>
      )}

      {/* Error Message */}

      {(error || copyError) && (
        <div className="tool-error" role="alert">
          {error || copyError}
        </div>
      )}

      {/* Input and Output */}

      <div className="editor-grid">
        <EditorPanel
          id="hash-input"
          title="Plain Text"
          value={input}
          placeholder="Enter your text..."
          onChange={(value) => {
            setInput(value);
            resetFeedback();
          }}
          actionLabel="Clear"
          onAction={handleClear}
        />

        <EditorPanel
          id="hash-output"
          title={`${algorithm} Hash`}
          value={output}
          placeholder={
            loading
              ? 'Generating hash...'
              : 'Hash will appear here...'
          }
          readOnly
          actionLabel={copied ? 'Copied!' : 'Copy'}
          actionDisabled={!output}
          onAction={handleCopy}
        />
      </div>

      {/* Hash Verification */}

      {mode === 'verify' && (
        <div className="hash-verification">
          <div className="format-field">
            <label htmlFor="expected-hash">
              Expected {algorithm} Hash
            </label>

            <textarea
              id="expected-hash"
              className="tool-input expected-hash"
              value={expectedHash}
              placeholder="Paste the hash you want to verify..."
              spellCheck={false}
              onChange={(e) =>
                setExpectedHash(e.target.value)
              }
            />
          </div>

          {/* Invalid Hash */}

          {normalizedHash && !isValidHash && (
            <div
              className="tool-error"
              role="alert"
            >
              Invalid {algorithm} hash.
              Expected {hashLengths[algorithm]} hexadecimal
              characters.
            </div>
          )}

          {/* Verification Result */}

          {canVerify && (
            <div
              role="status"
              className={
                isMatch
                  ? 'tool-success'
                  : 'tool-error'
              }
            >
              {isMatch
                ? 'Hash verified successfully. Both hashes match.'
                : 'Verification failed. Hashes do not match.'}
            </div>
          )}
        </div>
      )}

      {/* Hash Information */}

      <div className="hash-information">
        <span>Algorithm: {algorithm}</span>

        <span>
          Hash length: {output.length} characters
        </span>

        <span>
          {error
            ? 'Generation failed'
            : loading
              ? 'Generating...'
              : output
                ? 'Hash generated'
                : 'Waiting for input'}
        </span>
      </div>
    </div>
  );
}

/* =========================
   Main Hash Generator
========================= */

export default function HashGenerator() {
  const [mode, setMode] = useState<
    'digest' | 'bcrypt'
  >('digest');

  return (
    <div className="hash-container">

      {/* Hash Type Navigation */}

      <div className="tool-toolbar hash-mode-tabs">
        <button
          className={`btn ${
            mode === 'digest'
              ? 'btn-primary'
              : ''
          }`}
          aria-pressed={mode === 'digest'}
          onClick={() => setMode('digest')}
        >
          Digest Hash
        </button>

        <button
          className={`btn ${
            mode === 'bcrypt'
              ? 'btn-primary'
              : ''
          }`}
          aria-pressed={mode === 'bcrypt'}
          onClick={() => setMode('bcrypt')}
        >
          Bcrypt
        </button>
      </div>

      {/* Dynamic Component */}

      {mode === 'digest' ? (
        <DigestGenerator />
      ) : (
        <BcryptGenerator />
      )}
    </div>
  );
}