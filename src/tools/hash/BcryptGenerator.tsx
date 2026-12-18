import { useState } from 'react';

import {
  generateBcrypt,
  verifyBcrypt,
} from './bcrypt.utils';

export default function BcryptGenerator() {
  const [mode, setMode] = useState<
    'generate' | 'verify'
  >('generate');

  const [password, setPassword] = useState('');
  const [rounds, setRounds] = useState(10);
  const [hash, setHash] = useState('');

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const [verified, setVerified] =
    useState<boolean | null>(null);

  function resetFeedback() {
    setError('');
    setVerified(null);
    setCopied(false);
  }

  function handleClear() {
    setPassword('');
    setHash('');
    resetFeedback();
  }

  async function handleProcess() {
    setLoading(true);
    resetFeedback();

    try {
      if (mode === 'generate') {
        const result = await generateBcrypt(
          password,
          rounds
        );

        setHash(result);
      } else {
        const result = await verifyBcrypt(
          password,
          hash.trim()
        );

        setVerified(result);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Bcrypt processing failed.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(hash);

      setCopied(true);
      setError('');
    } catch {
      setError('Failed to copy hash.');
    }
  }

  return (
    <div className="tool-workspace bcrypt-workspace">
      <fieldset
        className="bcrypt-fieldset"
        disabled={loading}
      >
        <div className="tool-toolbar">
          <button
            className={`btn ${
              mode === 'generate'
                ? 'btn-primary'
                : ''
            }`}
            onClick={() => {
              setMode('generate');
              resetFeedback();
            }}
          >
            Generate
          </button>

          <button
            className={`btn ${
              mode === 'verify'
                ? 'btn-primary'
                : ''
            }`}
            onClick={() => {
              setMode('verify');
              resetFeedback();
            }}
          >
            Verify
          </button>

          <button
            className="btn"
            onClick={handleClear}
          >
            Clear
          </button>
        </div>

        <div className="format-field">
          <label htmlFor="bcrypt-password">
            Password
          </label>

          <div className="password-field">
            <input
              id="bcrypt-password"
              className="tool-input"
              type={showPassword ? 'text' : 'password'}
              value={password}
              autoComplete="off"
              placeholder="Enter password..."
              onChange={(e) => {
                setPassword(e.target.value);
                resetFeedback();

                if (mode === 'generate') {
                  setHash('');
                }
              }}
            />

            <button
              className="btn"
              onClick={() =>
                setShowPassword(!showPassword)
              }
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        {mode === 'generate' && (
          <div className="format-field">
            <label htmlFor="bcrypt-rounds">
              Salt Rounds
            </label>

            <select
              id="bcrypt-rounds"
              className="tool-select"
              value={rounds}
              onChange={(e) => {
                setRounds(Number(e.target.value));
                setHash('');
                resetFeedback();
              }}
            >
              <option value={10}>10</option>
              <option value={11}>11</option>
              <option value={12}>12</option>
            </select>
          </div>
        )}

        <div className="format-field">
          <label htmlFor="bcrypt-hash">
            {mode === 'generate'
              ? 'Generated Hash'
              : 'Bcrypt Hash'}
          </label>

          <textarea
            id="bcrypt-hash"
            className="tool-input bcrypt-output"
            value={hash}
            readOnly={mode === 'generate'}
            placeholder={
              mode === 'generate'
                ? 'Hash will appear here...'
                : 'Paste bcrypt hash here...'
            }
            spellCheck={false}
            onChange={(e) => {
              setHash(e.target.value);
              resetFeedback();
            }}
          />
        </div>

        <div className="tool-toolbar">
          <button
            className="btn btn-primary"
            onClick={handleProcess}
            disabled={
              !password.length ||
              loading ||
              (mode === 'verify' && !hash.trim())
            }
          >
            {loading
              ? 'Processing...'
              : mode === 'generate'
                ? 'Generate Hash'
                : 'Verify Password'}
          </button>

          <button
            className="btn"
            disabled={!hash}
            onClick={handleCopy}
          >
            {copied ? 'Copied!' : 'Copy Hash'}
          </button>
        </div>
      </fieldset>

      {error && (
        <div className="tool-error" role="alert">
          {error}
        </div>
      )}

      {verified !== null && (
        <div
          role="status"
          className={
            verified
              ? 'tool-success'
              : 'tool-error'
          }
        >
          {verified
            ? 'Password matches the bcrypt hash.'
            : 'Password does not match.'}
        </div>
      )}
    </div>
  );
}