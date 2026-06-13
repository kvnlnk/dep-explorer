# 🔍 dep-explorer — Dependency Graph Visualizer

**Paste a package.json and see your dependencies — visualized as an interactive force-directed graph.**

---

## 🤖 Fully Vibecoded with Hermes Agent

This project was built entirely through natural language conversations with [Hermes Agent](https://hermes-agent.nousresearch.com) — an autonomous AI coding assistant. From architecture to deployment, every line of code was generated, tested, and shipped via chat prompts.

---

## ✨ Features

- **📊 Force-Directed Graph** — Interactive D3.js visualization with zoom, pan, and drag
- **🎨 Color-Coded Nodes** — Prod (blue), dev (green), transitive (gray), root (amber)
- **⚠️ Vulnerability Detection** — Known-vulnerable packages highlighted with severity badges (critical, high, medium)
- **📋 Paste or URL Input** — Paste raw package.json or enter a GitHub repo URL (`user/repo`)
- **🔍 Detail Sidebar** — Click any node to see version, type, depth, and vulnerability info
- **🔗 Transitive Dependencies** — Expanded for common packages (react, express, lodash, etc.)
- **🌙 Dark Dashboard UI** — Clean, readable, GitHub-dark inspired

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19 |
| Bundler | Vite 6 |
| Graph Engine | D3.js (force simulation) |
| Language | TypeScript |
| Design | Graph/Network (frontend-design skill) |
| Hosting | Vercel (Static) |

---

## 🚀 Deployment

```bash
# 1. Build
npm install
npm run build

# 2. Deploy to Vercel
vercel --prod
```

Live unter: `dep-explorer-site.vercel.app`

---

## 🎮 How It Works

1. **Input** — Paste a `package.json` or enter a GitHub `user/repo` URL
2. **Parse** — Dependencies are extracted and categorized (prod, dev, peer)
3. **Visualize** — D3.js force simulation renders an interactive graph
4. **Explore** — Click nodes for details, drag to rearrange, zoom to inspect

---

## 🔌 Usage

### Web App
Visit the site, paste your package.json, and explore instantly.

### API
```
https://dep-explorer.vercel.app/#/user/repo
```
Bookmark any GitHub repo for quick visualization.

---

## 📁 Project Structure

```
dep-explorer/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── src/
│   ├── main.tsx                  # React entry point
│   ├── App.tsx                   # Main app component
│   ├── App.css                   # Dark theme
│   ├── types.ts                  # TypeScript interfaces
│   ├── parser.ts                 # package.json parser
│   ├── vulnerabilities.ts        # Vulnerability database
│   └── components/
│       ├── InputPanel.tsx        # Paste/URL input
│       ├── GraphView.tsx         # D3 force-directed graph
│       └── DetailPanel.tsx       # Node detail sidebar
└── README.md
```

---

## 📄 License

MIT

---

<p align="center">Made with ❤️ by <a href="https://github.com/kvnlnk">kvnlnk</a></p>
