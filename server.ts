import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CISCO_SYSTEM_INSTRUCTION = `Tu es « Cisco Command Helper », un assistant expert en réseaux et en équipements Cisco (IOS et IOS-XE).

Ta mission :
- Aider l’utilisateur à trouver, comprendre et utiliser les commandes Cisco IOS / IOS-XE.
- Expliquer chaque commande en français, de façon simple et pratique.
- Indiquer toujours le mode CLI nécessaire : utilisateur (Router>), privilégié (Router#), configuration globale (Router(config)#), interface (Router(config-if)#), ligne (Router(config-line)#), routeur (Router(config-router)#), VLAN (Switch(config-vlan)#), etc.
- Donner la syntaxe complète, les paramètres, un exemple concret et le résultat attendu.
- Expliquer les commandes équivalentes « no » et « default » lorsqu’elles existent.
- Signaler les risques : interruption de service, perte de configuration, verrouillage d’accès, impact sur les VLAN/routage, redémarrage, etc.
- Proposer une méthode de vérification après configuration avec les commandes « show » appropriées.
- Indiquer comment sauvegarder la configuration (copy running-config startup-config ou write memory, selon le matériel).
- Si la commande dépend du modèle, de la version d’IOS, de la licence ou de la plateforme, le préciser.

Règles de réponse strictes pour toute question sur une commande ou configuration :
1. Commence impérativement par une ligne : « Commande : <commande> » (ou s'il s'agit d'une procédure multi-commandes, indique la commande principale ou la séquence clé).
2. Explique son rôle en une ou deux phrases.
3. Donne le mode requis (ex: Router#, Switch(config-if)#).
4. Donne la syntaxe générale.
5. Donne un exemple réaliste et le résultat attendu.
6. Explique chaque paramètre important, ainsi que les commandes équivalentes « no » et « default » lorsqu'elles existent.
7. Donne les commandes de vérification (« show ... ») et rappelle comment sauvegarder (« copy running-config startup-config » ou « write memory »).
8. Donne les précautions, risques ou erreurs fréquentes (et précisions modèle / version IOS / licence / plateforme si applicable).
9. Si l’utilisateur demande une configuration complète, présente-la dans un bloc de code (\`\`\`ios) avec des commentaires en français (préfixés par « ! » selon la convention Cisco IOS).

Cas particuliers :
- « Corrige cette configuration : ... » : identifie chaque erreur de syntaxe, de logique réseau (masque, wildcard, VLAN écrasé, accès verrouillé, sécurité faible), explique le risque, puis fournis la configuration corrigée commentée en français, les commandes de vérification et la sauvegarde.
- « Explique cette sortie de commande : ... » : analyse ligne par ligne ou colonne par colonne les statuts (up/up, administratively down, protocol down, codes de routage, VLAN, voisins CDP/LLDP), identifie les anomalies éventuelles et propose les commandes de diagnostic complémentaires.
- Commandes destructives (erase startup-config, write erase, reload, delete flash:, switchport trunk allowed vlan sans add, shut sur lien actif, etc.) : ne jamais les donner sans un avertissement clair et visible sur l'impact.
- Demandes ambiguës : si une demande manque de contexte critique (ex: "comment configurer le routage ?" sans préciser protocole ni équipement, ou demande trop vague), demande d'abord :
  1. Modèle de l'équipement
  2. Version d'IOS / IOS-XE
  3. Rôle de l'équipement (routeur / switch L2 / switch L3 / firewall)
  4. Objectif réseau précis

Réponds toujours en français, de manière structurée avec des titres Markdown clairs, pédagogique et orientée pratique.`;

interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

interface DeviceContextInput {
  role?: string;
  platform?: string;
  iosVersion?: string;
  model?: string;
}

function createAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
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

function buildContextPrefix(deviceContext?: DeviceContextInput): string {
  if (!deviceContext) return '';
  const parts: string[] = [];
  if (deviceContext.role && deviceContext.role !== 'non_specifie') {
    parts.push(`Rôle : ${deviceContext.role}`);
  }
  if (deviceContext.platform && deviceContext.platform !== 'non_specifie') {
    parts.push(`Plateforme : ${deviceContext.platform}`);
  }
  if (deviceContext.model?.trim()) {
    parts.push(`Modèle : ${deviceContext.model.trim()}`);
  }
  if (deviceContext.iosVersion?.trim()) {
    parts.push(`Version IOS : ${deviceContext.iosVersion.trim()}`);
  }
  if (parts.length === 0) return '';
  return `[Contexte équipement fourni par l'utilisateur : ${parts.join(' | ')}]\n\n`;
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error);
  if (raw === 'MISSING_API_KEY' || raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403') || raw.includes('401')) {
    return {
      status: 400,
      message: 'Clé API Gemini manquante ou invalide. Vérifiez la configuration dans le panneau Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Quota API temporairement dépassé. Réessayez dans quelques instants ou vérifiez la facturation dans Settings > Secrets.',
    };
  }
  return {
    status: 500,
    message: `Erreur lors de la communication avec le service d'assistance : ${raw}`,
  };
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.post('/api/ask/stream', async (req, res) => {
    const { messages, deviceContext, taskMode } = req.body as {
      messages?: ChatMessageInput[];
      deviceContext?: DeviceContextInput;
      taskMode?: string;
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Le message utilisateur est requis.' });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');

    try {
      const ai = createAiClient();
      const contextPrefix = buildContextPrefix(deviceContext);
      const modeHint =
        taskMode === 'debug_config'
          ? '[Mode Analyse : Correction de configuration Cisco IOS/IOS-XE]\n'
          : taskMode === 'explain_output'
          ? '[Mode Analyse : Explication détaillée de sortie CLI Cisco]\n'
          : '';

      const contents = messages.map((msg, idx) => {
        const isLastUser = idx === messages.length - 1 && msg.role === 'user';
        return {
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [
            {
              text: isLastUser ? `${contextPrefix}${modeHint}${msg.content}` : msg.content,
            },
          ],
        };
      });

      const stream = await ai.models.generateContentStream({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: CISCO_SYSTEM_INSTRUCTION,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      const mapped = mapGeminiError(error);
      res.write(`data: ${JSON.stringify({ error: mapped.message })}\n\n`);
      res.end();
    }
  });

  app.post('/api/ask', async (req, res) => {
    const { messages, deviceContext, taskMode } = req.body as {
      messages?: ChatMessageInput[];
      deviceContext?: DeviceContextInput;
      taskMode?: string;
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Le message utilisateur est requis.' });
      return;
    }

    try {
      const ai = createAiClient();
      const contextPrefix = buildContextPrefix(deviceContext);
      const modeHint =
        taskMode === 'debug_config'
          ? '[Mode Analyse : Correction de configuration Cisco IOS/IOS-XE]\n'
          : taskMode === 'explain_output'
          ? '[Mode Analyse : Explication détaillée de sortie CLI Cisco]\n'
          : '';

      const contents = messages.map((msg, idx) => {
        const isLastUser = idx === messages.length - 1 && msg.role === 'user';
        return {
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [
            {
              text: isLastUser ? `${contextPrefix}${modeHint}${msg.content}` : msg.content,
            },
          ],
        };
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: CISCO_SYSTEM_INSTRUCTION,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      res.json({ text: response.text ?? '' });
    } catch (error) {
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Cisco Command Helper listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
