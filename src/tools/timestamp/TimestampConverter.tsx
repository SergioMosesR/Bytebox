import { useState, useEffect } from 'react';

import EditorPanel from '../../components/EditorPanel';

import {
  timestampToDate,
  dateToTimestamp,
  getUnixSeconds,
  formatDate,
} from './timestamp.utils';

import type {
  TimestampUnit,
  Timezone,
} from './timestamp.utils';

export default function TimestampConverter() {
  const [now, setNow] = useState(() => Date.now());

  const [timestamp, setTimestamp] = useState('');
  const [unit, setUnit] =
    useState<TimestampUnit>('seconds');

  const [dateInput, setDateInput] = useState('');
  const [timezone, setTimezone] =
    useState<Timezone>('local');

  const [copied, setCopied] = useState('');
  const [copyError, setCopyError] = useState('');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  let dateOutput = '';
  let timestampOutput = '';

  let timestampError = '';
  let dateError = '';

  if (timestamp.trim()) {
    try {
      const date = timestampToDate(timestamp, unit);

      dateOutput = formatDate(date);
    } catch (error) {
      timestampError =
        error instanceof Error
          ? error.message
          : 'Conversion failed.';
    }
  }

  if (dateInput) {
    try {
      const milliseconds = dateToTimestamp(
        dateInput,
        timezone
      );

      timestampOutput = [
        `Seconds: ${getUnixSeconds(milliseconds)}`,
        `Milliseconds: ${milliseconds}`,
      ].join('\n\n');
    } catch (error) {
      dateError =
        error instanceof Error
          ? error.message
          : 'Conversion failed.';
    }
  }

  function resetFeedback() {
    setCopied('');
    setCopyError('');
  }

  function handleUseNow() {
    const currentTime = Date.now();

    setTimestamp(
      String(
        unit === 'seconds'
          ? getUnixSeconds(currentTime)
          : currentTime
      )
    );

    resetFeedback();
  }

  async function handleCopy(
    value: string,
    target: string
  ) {
    try {
      await navigator.clipboard.writeText(value);

      setCopied(target);
      setCopyError('');
    } catch {
      setCopied('');
      setCopyError('Failed to copy result.');
    }
  }

  return (
    <div className="tool-workspace timestamp-workspace">

      {/* Live Timestamp */}

      <div className="live-timestamp">
        <span className="timestamp-label">
          Current Unix Timestamp
        </span>

        <h2>{getUnixSeconds(now)}</h2>

        <span className="timestamp-ms">
          {now} ms
        </span>

        <div className="timestamp-actions">
          <button
            className="btn btn-primary"
            onClick={handleUseNow}
          >
            Use Now
          </button>

          <button
            className="btn"
            onClick={() =>
              handleCopy(
                String(getUnixSeconds(now)),
                'current'
              )
            }
          >
            {copied === 'current'
              ? 'Copied!'
              : 'Copy'}
          </button>
        </div>
      </div>

      {copyError && (
        <div className="tool-error" role="alert">
          {copyError}
        </div>
      )}

      {/* Timestamp to Date */}

      <div className="timestamp-section">
        <h2>Timestamp to Date</h2>

        <div className="tool-toolbar timestamp-toolbar">
          <div className="format-field">
            <label htmlFor="timestamp-input">
              Unix Timestamp
            </label>

            <input
              id="timestamp-input"
              className="tool-input"
              type="text"
              value={timestamp}
              placeholder="1704067200"
              onChange={(e) => {
                setTimestamp(e.target.value);
                resetFeedback();
              }}
            />
          </div>

          <div className="format-field">
            <label htmlFor="timestamp-unit">
              Unit
            </label>

            <select
              id="timestamp-unit"
              className="tool-select"
              value={unit}
              onChange={(e) => {
                setUnit(e.target.value as TimestampUnit);
                resetFeedback();
              }}
            >
              <option value="seconds">
                Seconds
              </option>

              <option value="milliseconds">
                Milliseconds
              </option>
            </select>
          </div>
        </div>

        {timestampError && (
          <div className="tool-error" role="alert">
            {timestampError}
          </div>
        )}

        <EditorPanel
          id="timestamp-result"
          title="Converted Date"
          value={dateOutput}
          placeholder="Result will appear here..."
          readOnly
          actionLabel={
            copied === 'date' ? 'Copied!' : 'Copy'
          }
          actionDisabled={!dateOutput}
          onAction={() =>
            handleCopy(dateOutput, 'date')
          }
        />
      </div>

      {/* Date to Timestamp */}

      <div className="timestamp-section">
        <h2>Date to Timestamp</h2>

        <div className="tool-toolbar timestamp-toolbar">
          <div className="format-field">
            <label htmlFor="date-input">
              Date and Time
            </label>

            <input
              id="date-input"
              className="tool-input"
              type="datetime-local"
              step={1}
              value={dateInput}
              onChange={(e) => {
                setDateInput(e.target.value);
                resetFeedback();
              }}
            />
          </div>

          <div className="format-field">
            <label htmlFor="date-timezone">
              Timezone
            </label>

            <select
              id="date-timezone"
              className="tool-select"
              value={timezone}
              onChange={(e) => {
                setTimezone(e.target.value as Timezone);
                resetFeedback();
              }}
            >
              <option value="local">
                Local Time
              </option>

              <option value="utc">
                UTC
              </option>
            </select>
          </div>
        </div>

        {dateError && (
          <div className="tool-error" role="alert">
            {dateError}
          </div>
        )}

        <EditorPanel
          id="date-result"
          title="Converted Timestamp"
          value={timestampOutput}
          placeholder="Result will appear here..."
          readOnly
          actionLabel={
            copied === 'timestamp'
              ? 'Copied!'
              : 'Copy'
          }
          actionDisabled={!timestampOutput}
          onAction={() =>
            handleCopy(timestampOutput, 'timestamp')
          }
        />
      </div>
    </div>
  );
}