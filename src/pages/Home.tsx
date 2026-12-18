import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Search,
  X,
  CodeXml,
  Braces,
  Terminal,
} from 'lucide-react';
import { tools } from '../config/tools';

function Layers() {
  return (
    <div className="art" aria-hidden="true">
      <div className="wire">
        <i />
        <i />
        <i />
      </div>
      <div className="plate back">
        <Terminal size={34} />
        <i />
        <i />
        <i />
      </div>
      <div className="plate mid">
        <CodeXml size={43} />
        <i />
        <i />
        <i />
      </div>
      <div className="plate front">
        <div className="traffic">
          <b />
          <b />
          <b />
        </div>
        <div className="plate-body">
          <Braces size={42} />
          <div>
            <i />
            <i />
            <i />
          </div>
        </div>
        <i />
        <i />
      </div>
    </div>
  );
}

export default function Home() {
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const visible = tools.filter((t) =>
    [t.name, t.description, t.search]
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  useEffect(() => {
    function focus(event: KeyboardEvent) {
      if (
        event.key === '/' &&
        event.target !== input.current &&
        !event.metaKey &&
        !event.ctrlKey
      ) {
        event.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener('keydown', focus);
    return () => window.removeEventListener('keydown', focus);
  }, []);
  return (
    <>
      <title>ByteBox — Developer tools by Sergio Moses Riyanto</title>
      <section className="hero">
        <div>
          <h1>
            Developer tools,
            <br />
            <em>all in one box.</em>
          </h1>
          <p>
            Convert files, format data, and verify hashes. <br />
            Everything runs in your browser.
          </p>
        </div>
        <Layers />
      </section>
      <section aria-labelledby="tools-title">
        <div className="section-head">
          <h2 id="tools-title">All tools</h2>
          <div className="search">
            <Search size={17} />
            <input
              ref={input}
              placeholder="Search tools"
              aria-label="Search tools"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setQuery('');
              }}
            />
            {query ? (
              <button aria-label="Clear search" onClick={() => setQuery('')}>
                <X size={16} />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </div>
        </div>
        <div className="tools-grid">
          {visible.map((tool) => (
            <Link key={tool.id} to={tool.path} className="tool-card">
              <div className="card-icons">
                <tool.icon size={29} strokeWidth={1.7} />
                <ArrowUpRight size={21} />
              </div>
              <h3>{tool.name}</h3>
              <p>{tool.description}</p>
            </Link>
          ))}
        </div>
        {!visible.length && (
          <p role="status">No matching tools. Try a format like PNG or JSON.</p>
        )}
      </section>
    </>
  );
}
