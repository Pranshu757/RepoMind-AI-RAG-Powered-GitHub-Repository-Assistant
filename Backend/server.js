import express from 'express';
import { execFile } from 'child_process';
import fs from 'fs';
import path from 'path';
import { GoogleGenerativeAI } from '@google/generative-ai';

import dotenv from 'dotenv';
import connectDb from './src/Database/dbConnection.js';
import { pool } from './src/Database/dbConnection.js';
import similarity from "compute-cosine-similarity";
import cors from 'cors';

connectDb();
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const apiKey = process.env.API_KEY;
if (!apiKey) {
    throw new Error('API_KEY environment variable is required');
}

const ai = new GoogleGenerativeAI(apiKey);
const embeddingAi = ai;

function getFiles(dir) {
    let results = [];
    const files = fs.readdirSync(dir);

    for (const file of files) {
        const filePath = path.join(dir, file);
        if (fs.statSync(filePath).isDirectory()) {
            results = results.concat(getFiles(filePath));
        } else {
            results.push(filePath);
        }
    }
    return results;
}

function createChunks(text, chunkSize = 1000) {
    const chunks = [];
    for (let i = 0; i < text.length; i += chunkSize) {
        chunks.push(text.slice(i, i + chunkSize));
    }
    return chunks;
}

const validExtensions = ['.js', '.ts', '.jsx', '.tsx', '.md', '.json', '.py', '.java', '.cpp', '.c', '.go', '.rb', '.php', '.html', '.css', '.sql', '.yml', '.yaml'];
const excludeDirs = ['node_modules', '.git', 'dist', 'build', 'package-lock.json', '.env'];

// API 1: Clone repository
app.post('/url', async (req, res) => {
    try {
        const { repo_url } = req.body;

        if (!repo_url) {
            return res.status(400).json({message: 'repo_url is required'});
        }

        const existing = await pool.query(
            "SELECT * FROM repos WHERE repo_url = $1",
            [repo_url]
        );

        if (existing.rows.length > 0) {
            return res.json({
                alreadyExists: true,
                repoId: existing.rows[0].id
            });
        }

        const repo_name = repo_url.split('/').pop().replace('.git', '');
        const result = await pool.query(
            `INSERT INTO repos (repo_url, repo_name) VALUES ($1, $2) RETURNING id`,
            [repo_url, repo_name]
        );

        const repoId = result.rows[0].id;

        await new Promise((resolve, reject) => {
            execFile('git', ['clone', repo_url], (err) => {
                if (err) reject(err);
                else resolve();
            });
        });

        res.status(200).json({
            alreadyExists: false,
            repoId,
            message: "Repository cloned successfully"
        });

    } catch (error) {
        console.error('Clone error:', error.message);
        res.status(500).json({message: error.message});
    }
});

// API 2: Index repository (process files and create embeddings)
app.post('/index/:id', async (req, res) => {
    try {
        const { id } = req.params;
        console.log(`Indexing repository with id: ${id}`);

        const project = await pool.query(
            "SELECT * FROM repos WHERE id = $1",
            [id]
        );

        if (project.rows.length === 0) {
            return res.status(404).json({message: 'Repository not found'});
        }

        const repo_name = project.rows[0].repo_name;
        const repoPath = `./${repo_name}`;

        console.log(`Repository path: ${repoPath}`);

        if (!fs.existsSync(repoPath)) {
            return res.status(400).json({message: `Repository directory not found at ${repoPath}`});
        }

        await pool.query("DELETE FROM chunks WHERE repo_id = $1", [id]);
        console.log('Deleted old chunks');

        const allFiles = getFiles(repoPath);
        console.log(`Found ${allFiles.length} total files`);

        const fileData = [];

        for (const file of allFiles) {
            const skip = excludeDirs.some(dir => file.includes(dir));
            if (skip) continue;

            const ext = path.extname(file);
            if (!validExtensions.includes(ext)) continue;

            const content = fs.readFileSync(file, 'utf-8');
            fileData.push({filePath: file, content});
        }

        console.log(`Filtered to ${fileData.length} valid files`);

        if (fileData.length === 0) {
            return res.status(400).json({message: 'No valid files found'});
        }

        const allChunks = [];
        for (const file of fileData) {
            const chunks = createChunks(file.content);
            chunks.forEach((chunk, index) => {
                allChunks.push({
                    filePath: file.filePath,
                    chunkNumber: index + 1,
                    content: chunk
                });
            });
        }

        console.log(`Created ${allChunks.length} chunks`);

        for (const chunk of allChunks) {
            console.log(`Embedding chunk from ${chunk.filePath}`);
            
            const embeddingModel = embeddingAi.getGenerativeModel({model: "gemini-embedding-001"});
            const response = await embeddingModel.embedContent(chunk.content);
            const embedding = response.embedding.values;

            await pool.query(
                `INSERT INTO chunks (repo_id, file_path, chunk_number, content, embedding)
                 VALUES ($1, $2, $3, $4, $5)`,
                [id, chunk.filePath, chunk.chunkNumber, chunk.content, JSON.stringify(embedding)]
            );
        }

        console.log('All chunks saved to database');

        res.status(200).json({
            message: "Repository indexed successfully",
            chunksCreated: allChunks.length
        });

    } catch (error) {
        console.error('Index error:', error);
        res.status(500).json({message: error.message});
    }
});

// API 3: Ask question about repository
app.post('/ask/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { question } = req.body;

        if (!question) {
            return res.status(400).json({message: 'question is required'});
        }

        const cached = await pool.query(
            "SELECT * FROM qa_cache WHERE repo_id = $1 AND question = $2",
            [id, question]
        );

        if (cached.rows.length > 0) {
            return res.json({answer: cached.rows[0].answer});
        }

        const embeddingModel = embeddingAi.getGenerativeModel({model: "gemini-embedding-001"});
        const questionEmbedding = await embeddingModel.embedContent(question);
        const questionVector = questionEmbedding.embedding.values;

        const chunks = await pool.query(
            "SELECT * FROM chunks WHERE repo_id = $1",
            [id]
        );

        if (chunks.rows.length === 0) {
            return res.json({answer: "Repository not indexed yet."});
        }

        const scoredChunks = chunks.rows.map(chunk => {
            try {
                const embedding = typeof chunk.embedding === 'string' 
                    ? JSON.parse(chunk.embedding) 
                    : chunk.embedding;
                return {
                    ...chunk,
                    score: similarity(questionVector, embedding)
                };
            } catch (e) {
                console.error('Error parsing embedding:', e.message);
                return {...chunk, score: 0};
            }
        });

        scoredChunks.sort((a, b) => b.score - a.score);
        const topChunks = scoredChunks.slice(0, 5);

        const context = topChunks
            .map(chunk => `File: ${chunk.file_path}\n${chunk.content}`)
            .join("\n\n");

        const model = ai.getGenerativeModel({model: "gemini-2.5-flash"});
        const response = await model.generateContent(`
Context from repository:
${context}

Question: ${question}

Answer ONLY from the context provided.
Instructions:

1. Give a direct answer first in short.
2. Explain in simple language.
3. Mention file names when relevant.
4. Use bullet points.
5. Keep the answer concise (8-10 lines).
6. Do NOT dump code unless asked.
If the question is about code implementation:
- Explain the flow
- Mention the file
- Show only small code snippets
- Avoid pasting large blocks
7. Explain like you are teaching a junior developer.
8. If answer is not found, say "Not found in repository".

Format:

## Answer
...

## Relevant Files
...

## Explanation
`);

        const answer = response.response.text();

        await pool.query(
            `INSERT INTO qa_cache (repo_id, question, answer) VALUES ($1, $2, $3)`,
            [id, question, answer]
        );

        res.json({answer});

    } catch (error) {
        console.error('Ask error:', error.message);
        res.status(500).json({message: error.message});
    }
});


//4
app.get("/repos", async (req, res) => {
  try {

    const repos = await pool.query(`
      SELECT *
      FROM repos
      ORDER BY id DESC
    `);

    res.json(repos.rows);

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});

//5
app.get("/repos", async (req, res) => {
  try {

    const repos = await pool.query(`
      SELECT *
      FROM repos
      ORDER BY id DESC
    `);

    res.json(repos.rows);

  } catch (err) {

    res.status(500).json({
      message: err.message,
    });

  }
});


app.listen(3009, () => {
    console.log("Server running on port 3009");
});
