# Setup

```bash
# Initialize project
cd /root/dep-explorer

# Git setup
git init
git config user.name 'kvnlnk'
git config user.email 'kvnlnk@users.noreply.github.com'

# Create React + Vite project
npm create vite@latest . -- --template react-ts
npm install
npm install d3
npm install -D @types/d3

# .env
VITE_APP_TITLE=dep-explorer
```

## .gitignore
Standard Vite .gitignore + node_modules, dist, .env.local

## .env.example
```
VITE_APP_TITLE=dep-explorer
```
