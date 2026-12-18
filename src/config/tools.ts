import { Braces, Binary, Fingerprint, Clock, Hash, Images } from 'lucide-react';

export const tools = [
  {
    id: 'image',
    name: 'Image Converter',
    icon: Images,
    description: 'Convert images and PDFs, or trace a logo into SVG.',
    search: 'webp png jpg jpeg pdf svg vector gif avif bmp',
  },
  {
    id: 'json',
    name: 'Data Converter',
    icon: Braces,
    description: 'Switch between JSON, CSV, YAML, and plain text.',
    search: 'formatter minify',
  },
  {
    id: 'base64',
    name: 'Base64 Converter',
    icon: Binary,
    description: 'Encode and decode UTF-8 text with Base64.',
    search: 'unicode',
  },
  {
    id: 'uuid',
    name: 'UUID Generator',
    icon: Fingerprint,
    description: 'Generate up to 1,000 UUIDs at once.',
    search: 'random v4',
  },
  {
    id: 'timestamp',
    name: 'Timestamp Converter',
    icon: Clock,
    description: 'Convert Unix timestamps to dates and back.',
    search: 'time utc seconds milliseconds',
  },
  {
    id: 'hash',
    name: 'Hash Generator',
    icon: Hash,
    description: 'Generate and verify SHA, MD5, and bcrypt hashes.',
    search: 'password digest sha256',
  },
].map((tool) => ({ ...tool, path: '/tools/' + tool.id }));
