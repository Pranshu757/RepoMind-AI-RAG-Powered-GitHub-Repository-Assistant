# RepoMind AI

**RepoMind AI** is a RAG-powered GitHub Repository Assistant that enables users to analyze and chat with any public GitHub repository using natural language queries.

The application clones repositories, processes source code files, generates vector embeddings using Gemini AI, performs semantic search, and provides context-aware answers about the codebase.

---

## Features

* Analyze any public GitHub repository
* Automatic repository cloning and indexing
* Source code chunking and embedding generation
* Semantic search using vector embeddings
* Context-aware codebase Q&A using Gemini AI
* Repository history management
* Interactive chat interface
* Caching for faster repeated queries

---

## Architecture

```text
GitHub Repository
        │
        ▼
   Git Clone
        │
        ▼
 File Processing
        │
        ▼
    Chunking
        │
        ▼
 Gemini Embeddings
        │
        ▼
 PostgreSQL Storage
        │
        ▼
 Semantic Search
        │
        ▼
   Gemini AI
        │
        ▼
 Final Answer
```

---

## Tech Stack

### Frontend

* React.js
* Tailwind CSS
* React Router
* Axios

### Backend

* Node.js
* Express.js

### Database

* PostgreSQL

### AI & RAG

* Google Gemini AI
* Gemini Embeddings
* Semantic Search
* Cosine Similarity

---

## Project Workflow

1. User submits a GitHub repository URL.
2. Repository is cloned locally.
3. Source files are extracted and filtered.
4. Files are split into chunks.
5. Gemini generates vector embeddings for each chunk.
6. Embeddings are stored in PostgreSQL.
7. User asks a question about the repository.
8. Question embedding is generated.
9. Similarity search retrieves relevant chunks.
10. Gemini generates a context-aware response.

---

## Installation

### Clone Repository

```bash
git clone <repository-url>
cd RepoMind-AI
```

### Backend Setup

```bash
cd Backend

npm install
```

Create `.env`

```env
API_KEY=YOUR_GEMINI_API_KEY
```

Start Server

```bash
npm run dev
```

### Frontend Setup

```bash
cd Frontend

npm install

npm run dev
```

---

## API Endpoints

### Clone Repository

```http
POST /url
```

### Index Repository

```http
POST /index/:id
```

### Ask Questions

```http
POST /ask/:id
```

### Repository History

```http
GET /repos
```

---

## Example Questions

* Explain the project architecture.
* Which technologies are used?
* How does authentication work?
* Show the database flow.
* Explain the repository structure.
* Where is API integration implemented?

---

## Future Improvements

* pgvector integration
* Repository summaries
* Multi-repository chat
* Streaming AI responses
* Code syntax highlighting
* User authentication

---

## Author

**Pranshu Barasker**

MCA | Full-Stack Developer | AI Enthusiast
