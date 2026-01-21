# 🚀 Roflow - HTML to Webflow Converter

<div align="center">

![Roflow Banner](https://via.placeholder.com/800x200/0f172a/6366f1?text=Roflow)

**Seamlessly convert HTML/CSS websites to Webflow-ready elements**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38bdf8?logo=tailwindcss)](https://tailwindcss.com)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker)](https://docker.com)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

[Demo](#demo) • [Features](#features) • [Installation](#installation) • [Usage](#usage) • [Deployment](#deployment)

</div>

---

## ✨ Features

- **🎨 Premium UI** - Dark mode, glassmorphism, smooth animations
- **📁 Folder Upload** - Drag & drop entire website directories
- **⚡ Instant Conversion** - Parse HTML/CSS and generate Webflow JSON
- **📋 One-Click Copy** - Copy to clipboard, paste into Webflow Designer
- **🔒 Security** - Input validation, security headers, rate limiting ready
- **📱 PWA Ready** - Installable as a Progressive Web App
- **🐳 Docker** - Production-ready containerization

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **Parser**: Cheerio, CSS
- **Icons**: Lucide React

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/roflow.git
cd roflow/webapp

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🚀 Usage

1. **Prepare** your HTML/CSS website folder
2. **Upload** by dragging folder onto the drop zone
3. **Wait** for conversion to complete
4. **Copy** the generated JSON
5. **Paste** into Webflow Designer (Cmd/Ctrl + V)

## 🐳 Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up -d

# Or build manually
docker build -t roflow .
docker run -p 3000:3000 roflow
```

## 📁 Project Structure

```
webapp/
├── app/                 # Next.js App Router
│   ├── layout.tsx      # Root layout with SEO
│   ├── page.tsx        # Main converter page
│   └── globals.css     # Global styles
├── components/          # React components
│   ├── FileUpload.tsx  # Folder upload
│   ├── ToastProvider.tsx
│   ├── Skeleton.tsx
│   └── ErrorBoundary.tsx
├── lib/                 # Utilities
│   ├── converter.ts    # Core conversion logic
│   ├── validation.ts   # File validation
│   └── env.ts          # Environment config
├── public/              # Static assets
├── Dockerfile          # Production container
└── docker-compose.yml  # Docker orchestration
```

## ⚙️ Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_APP_NAME` | Application name | Roflow |
| `NEXT_PUBLIC_APP_URL` | Base URL | http://localhost:3000 |
| `MAX_FILE_SIZE_MB` | Max upload size | 50 |
| `MAX_FILES_COUNT` | Max files per upload | 100 |

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) first.

## 📄 License

MIT © [Roflow Team](https://github.com/yourusername)

---

<div align="center">
Made with ❤️ and ☕
</div>
