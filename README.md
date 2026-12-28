# Daily Task Tracker

A clean, lightweight, zero-dependency daily task tracker built with semantic HTML, modern CSS, and vanilla JavaScript. Works straight in the browser with automatic `localStorage` persistence and light/dark mode support.

## Features

- **Add, edit, complete, and delete tasks** (double-click a task or click **Edit** for inline editing)
- **Priority tags** (`Low`, `Medium`, `High`)
- **Live progress bar** showing completion count and percentage
- **Filter & search** by `All`, `Active`, or `Completed`, plus instant keyword search
- **Light & dark theme toggle** with automatic system preference detection
- **Persistent storage** using browser `localStorage`
- **Accessible & responsive** with keyboard shortcut (`/` to focus the input), ARIA live updates, and native `<dialog>` confirmation

## Getting Started

No build step or package manager required!

1. Download or clone this repository.
2. Open `index.html` in any modern web browser.

## Deploy to GitHub Pages

1. Create a new repository on GitHub (e.g., `daily-task-tracker`).
2. Upload all files from this folder (or push them using Git).
3. In your GitHub repository, go to **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, and click **Save**.
5. Your live app will be available at `https://<your-username>.github.io/<repo-name>/`.

## Project Structure

```text
daily-task-tracker/
├── index.html      # Semantic page markup & confirmation dialog
├── styles.css      # Responsive layout, light/dark themes, and states
├── app.js          # State management, DOM rendering, and localStorage
├── LICENSE         # MIT License
├── .gitignore      # Common OS and editor ignores
└── README.md       # Project documentation
```

## Ideas to Customize

- Add due dates or categories to tasks
- Add drag-and-drop task reordering
- Export and import tasks as JSON

## License

This project is open source and available under the [MIT License](LICENSE).
