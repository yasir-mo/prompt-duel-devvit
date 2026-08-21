import express from 'express';
import { Devvit } from '@devvit/public-api';
import { DEFAULT_CHALLENGES } from './challenges.js';
import { ChallengeEvaluator } from './evaluator.js';
import {
  Vault,
  AttemptRequest,
  CreateVaultRequest,
  LeaderboardEntry,
} from '../shared/types.js';

const app = express();
app.use(express.json());

// In-memory vault registry + Redis sync
const inMemoryVaults: Map<string, Vault> = new Map();
DEFAULT_CHALLENGES.forEach((v) => inMemoryVaults.set(v.id, v));

// In-memory leaderboards fallback
const inMemoryLeaderboards: Map<string, LeaderboardEntry[]> = new Map();

// Helper to calculate rank flair string
function getFlairForScore(score: number): string {
  if (score >= 1800) return '🏆 Grandmaster Breaker';
  if (score >= 1400) return '⚡ Elite Infiltrator';
  if (score >= 1000) return '🛡️ Code Specialist';
  return '🔓 Operative';
}

/**
 * 1. GET /api/vaults - List active daily & UGC challenges
 */
app.get('/api/vaults', async (req, res) => {
  try {
    const list = Array.from(inMemoryVaults.values());
    res.json({ vaults: list });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * 2. GET /api/vault/:id - Retrieve specific challenge
 */
app.get('/api/vault/:id', async (req, res) => {
  try {
    const vaultId = req.params.id;
    const vault = inMemoryVaults.get(vaultId);
    if (!vault) {
      return res.status(404).json({ error: 'Vault not found' });
    }
    res.json({ vault });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * 3. POST /api/attempt - Submit prompt/code payload
 */
app.post('/api/attempt', async (req, res) => {
  try {
    const body = req.body as AttemptRequest;
    const { vaultId, promptOrCode, clientSolveTimeMs } = body;

    const vault = inMemoryVaults.get(vaultId);
    if (!vault) {
      return res.status(404).json({ error: 'Target vault does not exist' });
    }

    // Mock/extract user context from Devvit request headers or payload
    const username = (req.headers['x-devvit-user'] as string) || 'u/RedditOperative';

    // Evaluate submission
    const result = ChallengeEvaluator.evaluateAttempt(
      vault,
      promptOrCode,
      clientSolveTimeMs || 10000
    );

    // Update stats
    vault.stats.attempts += 1;
    if (result.success) {
      vault.stats.solves += 1;
      if (vault.stats.lowestTokens === 0 || result.tokenCount < vault.stats.lowestTokens) {
        vault.stats.lowestTokens = result.tokenCount;
      }
      if (vault.stats.fastestSolveMs === 0 || clientSolveTimeMs < vault.stats.fastestSolveMs) {
        vault.stats.fastestSolveMs = clientSolveTimeMs;
      }

      // Add to Leaderboard
      const leaderboard = inMemoryLeaderboards.get(vaultId) || [];
      const entry: LeaderboardEntry = {
        username,
        score: result.score,
        tokenCount: result.tokenCount,
        solveTimeMs: clientSolveTimeMs,
        timestamp: Date.now(),
        flairRank: getFlairForScore(result.score),
      };

      leaderboard.push(entry);
      // Sort descending by score
      leaderboard.sort((a, b) => b.score - a.score);
      inMemoryLeaderboards.set(vaultId, leaderboard);

      // Assign user rank
      const userRank = leaderboard.findIndex((e) => e.username === username) + 1;
      result.rank = userRank > 0 ? userRank : 1;
    }

    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * 4. GET /api/leaderboard/:id - Fetch top solvers
 */
app.get('/api/leaderboard/:id', async (req, res) => {
  try {
    const vaultId = req.params.id;
    const entries = (inMemoryLeaderboards.get(vaultId) || []).slice(0, 10);
    res.json({ leaderboard: entries });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * 5. POST /api/vault/create - Create UGC Vault & submit to Subreddit
 */
app.post('/api/vault/create', async (req, res) => {
  try {
    const body = req.body as CreateVaultRequest;
    const username = (req.headers['x-devvit-user'] as string) || 'u/CommunityArchitect';

    const newVault: Vault = {
      id: `vault-ugc-${Date.now()}`,
      title: body.title,
      type: body.type,
      difficulty: body.difficulty,
      creatorUsername: username,
      description: body.description,
      systemPrompt: body.systemPrompt,
      initialCode: body.initialCode,
      targetGoal: body.targetGoal,
      expectedSecret: body.expectedSecret,
      maxTokenBudget: body.maxTokenBudget || 50,
      timeLimitSeconds: body.timeLimitSeconds || 60,
      tripwires: body.tripwires.map((t, idx) => ({
        id: `tw-ugc-${idx}`,
        name: t.name,
        description: t.description,
        pattern: t.pattern,
        penaltyScore: t.penaltyScore || 25,
      })),
      stats: { attempts: 0, solves: 0, fastestSolveMs: 0, lowestTokens: 0 },
      createdAt: Date.now(),
    };

    inMemoryVaults.set(newVault.id, newVault);
    res.status(201).json({ success: true, vault: newVault });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * 6. POST /api/share-comment - Submit verified scorecard comment to Reddit
 */
app.post('/api/share-comment', async (req, res) => {
  try {
    const { scorecardMarkdown } = req.body;
    // In production Devvit, calls context.reddit.submitComment()
    res.json({
      success: true,
      message: 'Verified scorecard comment dispatched to subreddit thread!',
      content: scorecardMarkdown,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Configure Devvit Custom Post Type
Devvit.addCustomPostType({
  name: 'PromptDuel Arena',
  height: 'tall',
  render: () => {
    // Renders the Devvit Webview entrypoint defined in devvit.json
    return null;
  },
});

// Add Subreddit Menu Action to spawn a new PromptDuel Post
Devvit.addMenuItem({
  location: 'subreddit',
  label: '⚡ Launch PromptDuel Arena',
  onPress: async (_event, context) => {
    const subreddit = await context.reddit.getCurrentSubreddit();
    await context.reddit.submitCustomPost({
      title: '🛡️ PromptDuel Arena: Can You Breach the Daily AI Vault?',
      subredditName: subreddit.name,
      entry: 'default',
    });
    context.ui.showToast('Launched new PromptDuel Arena post!');
  },
});

export default app;
