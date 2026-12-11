import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/ai-helper', async (req, res) => {
    const { query, lastCommand, lastError } = req.body ?? {};
    const promptText = typeof query === 'string' ? query.trim() : '';

    if (!promptText) {
      return res.status(400).json({
        error: 'Please enter a terminal command, package error, or Termux question.',
      });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in Settings > Secrets. Add your Gemini API key in AI Studio Secrets to run live AI Helper diagnostics.',
      });
    }

    try {
      const userPrompt = [
        `User issue: ${promptText}`,
        lastCommand ? `Last terminal command: ${lastCommand}` : '',
        lastError ? `Observed output/error: ${lastError}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: userPrompt,
        config: {
          systemInstruction:
            'You are Termux Ultimate AI Helper, a focused Linux/Termux & Android terminal troubleshooting assistant. Analyze command errors, pkg/apt issues, storage/permission problems, Python/Node/Git setup errors, and Termux configuration problems. Respond ONLY with practical, safe Termux/Linux shell commands, clear root-cause explanation, and concise step-by-step fixes. Refuse non-terminal topics politely.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              diagnosis: {
                type: Type.STRING,
                description: 'Concise 1-2 sentence explanation of why the error or issue happens in Termux.',
              },
              fixedCommands: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Exact copy-ready shell commands to fix or accomplish the task in Termux.',
              },
              steps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Short ordered step-by-step fix instructions (2-5 steps).',
              },
            },
            required: ['diagnosis', 'fixedCommands', 'steps'],
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      return res.json({
        diagnosis: parsed.diagnosis || 'Command analysis completed.',
        fixedCommands: Array.isArray(parsed.fixedCommands) ? parsed.fixedCommands : [],
        steps: Array.isArray(parsed.steps) ? parsed.steps : [],
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to reach Gemini API.';
      console.error('AI Helper error:', message);
      return res.status(502).json({
        error: `AI Helper request failed: ${message}`,
      });
    }
  });

  app.post('/api/ai-fix-file', async (req, res) => {
    const { filename, fileContent, command, errorOutput } = req.body ?? {};
    const safeFile = typeof filename === 'string' ? filename.trim() : '';
    const safeContent = typeof fileContent === 'string' ? fileContent : '';
    const safeCmd = typeof command === 'string' ? command.trim() : '';
    const safeErr = typeof errorOutput === 'string' ? errorOutput.trim() : '';

    if (!safeFile || !safeContent) {
      return res.status(400).json({
        error: 'Filename and file content are required for AI file repair.',
      });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in Settings > Secrets. Add your Gemini API key in AI Studio Secrets to enable AI auto-fix.',
      });
    }

    try {
      const prompt = [
        `Target file: ${safeFile}`,
        `Command executed: ${safeCmd || safeFile}`,
        `Observed error:\n${safeErr}`,
        `Current file content:\n\`\`\`\n${safeContent}\n\`\`\``,
      ].join('\n\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are Termux Ultimate Auto-Fix Engine. Inspect the broken file and its terminal error, fix the exact bug(s) in the file so the command runs cleanly without errors, and return the complete corrected file content along with a brief diagnosis and the exact command to re-run.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              diagnosis: {
                type: Type.STRING,
                description: 'Short 1-2 sentence explanation of the exact bug found in the file.',
              },
              fixedFileContent: {
                type: Type.STRING,
                description: 'The complete, corrected source code for the file.',
              },
              nextCommand: {
                type: Type.STRING,
                description: 'The shell command to re-run the fixed file.',
              },
            },
            required: ['diagnosis', 'fixedFileContent', 'nextCommand'],
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      return res.json({
        diagnosis: parsed.diagnosis || 'Patched file error.',
        fixedFileContent: parsed.fixedFileContent || safeContent,
        nextCommand: parsed.nextCommand || safeCmd,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to reach Gemini API.';
      console.error('AI file-fix error:', message);
      return res.status(502).json({
        error: `AI Auto-Fix failed: ${message}`,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
