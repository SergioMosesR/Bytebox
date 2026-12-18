import { lazy, Suspense } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { tools } from '../config/tools';

const pages = {
  image: lazy(() => import('../tools/image/ImageConverter')),
  json: lazy(() => import('../tools/json-formatter/JsonFormatter')),
  base64: lazy(() => import('../tools/base64/Base64Converter')),
  uuid: lazy(() => import('../tools/uuid/UUIDGenerator')),
  timestamp: lazy(() => import('../tools/timestamp/TimestampConverter')),
  hash: lazy(() => import('../tools/hash/HashGenerator')),
};

export default function ToolPage() {
  const { toolId } = useParams();
  const tool = tools.find((item) => item.id === toolId);
  if (!tool) return <Link to="/">Tool not found. Return to all tools.</Link>;
  const Component = pages[tool.id as keyof typeof pages];
  return (
    <section className="tool-page">
      <title>{tool.name + ' — ByteBox'}</title>
      <Link className="back-link" to="/">
        <ArrowLeft size={16} /> All tools
      </Link>
      <h1>
        <tool.icon strokeWidth={1.7} />
        {tool.name}
      </h1>
      <p>{tool.description}</p>
      <Suspense fallback={<p role="status">Loading tool…</p>}>
        <Component key={tool.id} />
      </Suspense>
    </section>
  );
}
