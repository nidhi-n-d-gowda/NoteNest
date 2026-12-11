# NoteNest — Smart Note Taking Application

## 1. Project Title
**NoteNest – Smart Note Taking Application**  
*AI-Assisted Software Development Lab — Program 08*

---

## 2. Project Description
**NoteNest** is a modern, full-stack, real-time note-taking web application designed with a clean SaaS dashboard aesthetic. Users can create, edit, organize, search, pin, colour-code, preview in Markdown, and export notes as PDF or Markdown (`.md`) files. Powered by **Socket.IO**, any note created, updated, or deleted in one browser tab synchronizes automatically across all other open tabs without requiring a page refresh.

---

## 3. Features
- **Full CRUD with MongoDB Persistence**: Create, read, update, and delete notes stored permanently in MongoDB Atlas.
- **Real-Time Live Synchronization (Socket.IO)**: Changes (`noteCreated`, `noteUpdated`, `noteDeleted`) appear instantly across multiple open browser tabs.
- **Markdown Editor & Safe Preview**: Built-in formatting toolbar (headings, bold, italic, lists, links, code blocks) with an Edit / Preview toggle. Raw HTML is never rendered unsafely.
- **Pin & Priority Ordering**: Pin important notes so they always appear at the top of the dashboard.
- **Instant Search & Filtering**: Search live while typing across note titles, content, and tags; filter by All Notes, Pinned Notes, Recently Updated, or individual Tags.
- **Custom Colour Coding**: Choose from 6 soft pastel & crisp white card themes.
- **PDF & Markdown Export**: Export all notes, filtered notes, or custom-selected notes into a formatted multi-page PDF (`jsPDF`) or portable `.md` file.
- **Responsive Design**: Works smoothly across desktop, laptop, tablet, and mobile screens.

---

## 4. Technologies Used
- **Frontend**: React 18, Vite, JavaScript (ES6+), HTML5, CSS3, Lucide React, React Markdown (`remark-gfm`), jsPDF, React Toastify, Socket.IO Client
- **Backend**: Node.js, Express.js, REST API, Socket.IO, CORS, Dotenv
- **Database**: MongoDB Atlas, Mongoose ODM
- **Deployment**: Single-origin Render Web Service (Express serves the production React `dist/` build, REST API, and Socket.IO)

---

## 5. Folder Structure
```text
NoteNest/
├── client/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── DeleteConfirmModal.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── ExportModal.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── LoadingState.jsx
│   │   │   ├── NoteCard.jsx
│   │   │   ├── NoteModal.jsx
│   │   │   ├── NotePreviewModal.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── hooks/
│   │   │   ├── useNotes.js
│   │   │   └── useSocket.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   ├── constants.js
│   │   │   ├── dateUtils.js
│   │   │   └── exportNotes.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── noteController.js
│   ├── middleware/
│   │   └── errorHandler.js
│   ├── models/
│   │   └── Note.js
│   ├── routes/
│   │   └── noteRoutes.js
│   ├── socket/
│   │   └── socketHandler.js
│   ├── index.js
│   ├── package.json
│   └── seed.js
├── .env.example
├── .gitignore
├── package.json
├── render.yaml
└── README.md
```

---

## 6. Installation Instructions
1. **Prerequisites**: Install [Node.js](https://nodejs.org/) (v18 or higher) and Git.
2. **Navigate to the project folder**:
   ```bash
   cd NoteNest
   ```
3. **Install all dependencies** (both `server` and `client`):
   ```bash
   npm run install:all
   ```

---

## 7. How to Run Locally
1. Create a `.env` file in the root `NoteNest/` directory by copying `.env.example`:
   ```bash
   cp .env.example .env
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env`)*
2. Add your MongoDB Atlas connection string to `.env` (see Section 8).
3. *(Optional)* Seed sample demo notes into your empty database:
   ```bash
   npm run seed
   ```
4. **Start the backend server** (Terminal 1):
   ```bash
   npm run dev:server
   ```
5. **Start the frontend dev server** (Terminal 2):
   ```bash
   npm run dev:client
   ```
6. Open your browser to `http://localhost:5173`.  
   To test **live synchronization**, open `http://localhost:5173` in a second browser tab and create, edit, pin, or delete a note.

### Production Mode (Single-Origin Preview)
```bash
npm run build
npm start
```
Then open `http://localhost:5000`.

---

## 8. MongoDB Atlas Configuration
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and sign in or create a free account.
2. Create a **Free Shared Cluster (M0)**.
3. Under **Database Access**, create a database user with a username and password (remember these credentials).
4. Under **Network Access**, click **Add IP Address** and select **Allow Access from Anywhere** (`0.0.0.0/0`) so Render and your local machine can connect.
5. Click **Connect** → **Drivers** → copy the connection string:
   ```text
   mongodb+srv://<username>:<password>@<cluster-url>/notenest?retryWrites=true&w=majority
   ```
6. Replace `<username>` and `<password>` with your database user's credentials and paste it into your `.env` file.

---

## 9. Environment Variables
Create a `.env` file in the root directory (never commit `.env` to GitHub):

| Variable | Description | Example |
|---|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://user:pass@cluster.mongodb.net/notenest?retryWrites=true&w=majority` |
| `PORT` | Port for Express server | `5000` |
| `NODE_ENV` | Application environment | `development` or `production` |

---

## 10. GitHub Upload Instructions
1. Create a new repository on [GitHub](https://github.com/new) named `NoteNest` (do **not** initialize with README if pushing an existing folder).
2. Open a terminal inside the `NoteNest/` folder and run:
   ```bash
   git init
   git add .
   git status   # Verify .env and node_modules/ are NOT listed
   git commit -m "Initial commit: NoteNest Smart Note Taking Application"
   git branch -M main
   git remote add origin https://github.com/<your-username>/NoteNest.git
   git push -u origin main
   ```

---

## 11. Render Deployment Instructions (Single Web Service)
1. Go to [Render](https://render.com/) and sign in with your GitHub account.
2. Click **New +** → **Web Service**.
3. Connect your `NoteNest` GitHub repository.
4. Configure the service (or Render will auto-detect `render.yaml`):
   - **Environment**: `Node`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm start`
5. Scroll to **Environment Variables** and add:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = *(paste your MongoDB Atlas connection string)*
6. Click **Create Web Service**.
7. Wait for the build and deployment to finish. Once live, Render will provide your public URL (e.g., `https://notenest-xxxx.onrender.com`).

---

## 12. Live Application URL
- **Live Demo**: `https://your-notenest-app.onrender.com` *(Replace with your deployed Render URL)*

---

## 13. Screenshots
- **Dashboard & Pinned Notes**: *(Add screenshot here)*
- **Markdown Editor & Preview**: *(Add screenshot here)*
- **Live Multi-Tab Sync**: *(Add screenshot here)*
- **Mobile Responsive View**: *(Add screenshot here)*
