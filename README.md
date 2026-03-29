# 🧮 Basic Calculator

A clean, user-friendly desktop calculator application built with Electron. Inspired by the macOS Calculator app.

![Platform](https://img.shields.io/badge/platform-macOS-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Electron](https://img.shields.io/badge/electron-32.x-blueviolet)

## Features

- ➕ Basic arithmetic: addition, subtraction, multiplication, division
- 📐 Percentage calculations
- ⌨️ Full keyboard support
- 🎨 Native macOS look and feel
- 🔒 Secure expression evaluation (no `eval()`)
- 🖥️ Universal binary (Intel + Apple Silicon)

## Project Structure

```
basic-calculator/
├── backend/              # Electron main process
│   ├── main.js           # App entry point, window management, IPC
│   ├── calculator.js     # Calculation engine (tokenizer + parser + evaluator)
│   └── preload.js        # Context bridge for secure IPC
├── frontend/             # Renderer process (UI)
│   ├── index.html        # Calculator layout
│   ├── styles/
│   │   └── main.css      # macOS-inspired dark theme
│   └── scripts/
│       └── app.js        # UI controller, keyboard handling
├── build/                # Build resources (icons)
├── package.json          # Dependencies & build config
└── README.md
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- npm or yarn

### Install & Run

```bash
# Clone the repository
git clone https://github.com/turac-agent-bot/basic-calculator.git
cd basic-calculator

# Install dependencies
npm install

# Launch the app
npm start
```

### Build for macOS

```bash
# Build .dmg installer (Intel + Apple Silicon)
npm run build:mac
```

The output will be in the `dist/` directory.

## Keyboard Shortcuts

| Key            | Action              |
| -------------- | ------------------- |
| `0-9`          | Input numbers       |
| `.`            | Decimal point       |
| `+ - * /`      | Operators           |
| `%`            | Percentage          |
| `Enter` / `=`  | Calculate result    |
| `Escape` / `C` | Clear               |
| `Backspace`    | Delete last digit   |

## Architecture

- **Backend** (`backend/`): Electron main process handles window lifecycle and exposes a secure `calculate` IPC handler. The calculator engine uses a proper tokenizer → parser → evaluator pipeline instead of `eval()`.

- **Frontend** (`frontend/`): Pure HTML/CSS/JS renderer with a responsive grid layout. Communicates with the backend exclusively through the context bridge API.

## License

MIT © [Turac Agent Bot](https://github.com/turac-agent-bot)
