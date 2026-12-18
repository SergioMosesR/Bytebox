# ByteBox

A browser-based developer toolbox for everyday tasks, including data conversion, image processing, encoding, UUID generation, timestamp conversion, and hash verification.

Built as a personal project by [Sergio Moses Riyanto](https://sergiomoses.site/) using React and TypeScript. All tool processing takes place locally in the browser, with no backend or account required.

**Live demo:** [tools.sergiomoses.site](https://tools.sergiomoses.site/)

## Features

| Tool | Description |
| --- | --- |
| Image Converter | Convert between PNG, JPEG, WebP, BMP, SVG, and PDF. Supports multiple files, resizing, quality adjustment, SVG tracing, and ZIP downloads. |
| Data Converter | Convert between JSON, CSV, YAML, and plain text, with live output, indentation options, and JSON minification. |
| Base64 Converter | Encode and decode UTF-8 text using Base64. |
| UUID Generator | Generate up to 1,000 random version 4 UUIDs in one batch. |
| Timestamp Converter | Convert Unix timestamps in seconds or milliseconds to readable dates and vice versa, with local time and UTC support. |
| Hash Generator | Generate and verify MD5, SHA-1, SHA-256, SHA-384, SHA-512, and bcrypt hashes. |

The interface includes responsive layouts, searchable tools, keyboard shortcuts, and custom animations. Image conversion preferences can optionally be saved using local storage or session storage.

## Tech Stack

- **Frontend** — React, TypeScript, Vite, CSS
- **Routing** — React Router
- **Icons** — Lucide React
- **Data processing** — Papa Parse, YAML
- **Image and PDF processing** — Canvas API, ImageTracerJS, PDF.js, pdf-lib, fflate
- **Hashing** — Web Crypto API, bcryptjs, js-md5

## Getting Started

### Prerequisites

- Node.js (tested with Node.js 24)
- npm

From the project root, install dependencies and start the development server:

```bash
npm ci
npm run dev
```

Open the local URL displayed in your terminal, usually `http://localhost:5173`.

The `predev` and `prebuild` scripts automatically prepare the required PDF.js assets and font licenses.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm run build` | Type-check and build the application. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint to check the source code. |

## Project Structure

```text
bytebox/
├── public/           # Static assets
├── scripts/          # Asset preparation
├── src/
│   ├── components/   # Reusable UI components
│   ├── config/       # Tool registry
│   ├── layouts/      # Shared layout
│   ├── pages/        # Home and tool pages
│   ├── tools/        # Individual tool implementations
│   ├── App.tsx       # Application routes
│   ├── index.css     # Global styles
│   └── main.tsx      # Application entry point
└── package.json
```

## Notes

- Files, passwords, and tool inputs are processed in the browser without uploading them to a server. Image converter storage is limited to preferences.
- PDF conversion rasterizes pages, and SVG tracing approximates the original image with vector paths.
- MD5 and SHA-1 are available for compatibility with legacy systems. Use modern algorithms for security-sensitive applications.

## Author

Sergio Moses Riyanto · [Portfolio](https://sergiomoses.site/)
