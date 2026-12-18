# ACE ASSOCIATES — Industrial Automation Solution

**Established:** 2005–06  
**Proprietor:** Rajiv S. Ghugare  
**Address:** G72/G73, M.I.D.C., Gokulshirgaon, Kolhapur, Maharashtra – 416234  
**Email:** aceassociates2007@rediffmail.com  
**Phone:** 09890259717 / 8975379883

---

## Phase 1: Project Setup

### Tech Stack
- **Frontend:** React.js (Vite), Tailwind CSS, React Router DOM, Axios, Lucide React
- **Backend:** Node.js, Express.js, Mongoose (MongoDB Atlas), CORS, dotenv, Multer

---

### Prerequisites
- Node.js (v18+ recommended; tested on v24.14.1)
- npm
- MongoDB Atlas connection string (`MONGO_URI`)

---

### Environment Configuration

1. **Backend:**
   ```bash
   cp backend/.env.example backend/.env
   ```
   Update `backend/.env` with your MongoDB Atlas URI and desired port:
   - `PORT=5000`
   - `NODE_ENV=development`
   - `MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/ace_associates?retryWrites=true&w=majority`
   - `CLIENT_URL=http://localhost:5173`

2. **Frontend:**
   ```bash
   cp frontend/.env.example frontend/.env
   ```
   Default `VITE_API_BASE_URL=http://localhost:5000/api`.

---

### Installation & Running

#### 1. Backend
```bash
cd backend
npm install
npm run dev     # starts with node --watch server.js
# or
npm start       # starts with node server.js
```
Health check endpoint: `GET http://localhost:5000/api/v1/health`

#### 2. Frontend
```bash
cd frontend
npm install
npm run dev     # starts Vite dev server (default: http://localhost:5173)
```

---

### Notes
- `frontend/src/assets/` is reserved for the original **ACE ASSOCIATES** logo provided by the client.
- `backend/uploads/` contains `products`, `gallery`, `clients`, `resumes`, and `documents` subdirectories (tracked via `.gitkeep`, uploaded files ignored by Git).
