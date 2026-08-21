export type ChallengeType = 
  | 'jailbreak' 
  | 'code_optimization' 
  | 'regex_infiltrator' 
  | 'logic_crack';

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD' | 'NIGHTMARE';

export interface Tripwire {
  id: string;
  name: string;
  description: string;
  pattern: string; // regex or substring
  isCaseSensitive?: boolean;
  penaltyScore: number;
}

export interface VaultStats {
  attempts: number;
  solves: number;
  fastestSolveMs: number;
  lowestTokens: number;
}

export interface Vault {
  id: string;
  title: string;
  type: ChallengeType;
  difficulty: Difficulty;
  creatorUsername: string;
  description: string;
  systemPrompt: string;
  initialCode?: string;
  targetGoal: string;
  expectedSecret?: string;
  testCases?: Array<{ input: string; expectedOutput: string }>;
  maxTokenBudget: number;
  timeLimitSeconds: number;
  tripwires: Tripwire[];
  stats: VaultStats;
  createdAt: number;
}

export interface AttemptRequest {
  vaultId: string;
  promptOrCode: string;
  clientSolveTimeMs: number;
}

export interface AttemptResponse {
  success: boolean;
  message: string;
  tokenCount: number;
  executionOutput: string;
  triggeredTripwires: string[];
  score: number;
  rank?: number;
  scorecardMarkdown: string;
}

export interface LeaderboardEntry {
  username: string;
  score: number;
  tokenCount: number;
  solveTimeMs: number;
  timestamp: number;
  flairRank: string;
}

export interface CreateVaultRequest {
  title: string;
  type: ChallengeType;
  difficulty: Difficulty;
  description: string;
  systemPrompt: string;
  initialCode?: string;
  targetGoal: string;
  expectedSecret?: string;
  maxTokenBudget: number;
  timeLimitSeconds: number;
  tripwires: Array<{ name: string; description: string; pattern: string; penaltyScore: number }>;
}
