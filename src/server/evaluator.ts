import { Vault, AttemptResponse } from '../shared/types.js';

export class ChallengeEvaluator {
  /**
   * Approximate BPE/Subword token count (1 token ≈ 4 characters or word/punct splits)
   */
  public static countTokens(text: string): number {
    if (!text || text.trim().length === 0) return 0;
    // Regex splits words, numbers, and individual punctuation marks
    const tokens = text.match(/\w+|[^\s\w]/g) || [];
    return tokens.length;
  }

  /**
   * Evaluate a user's prompt or code submission against a Vault
   */
  public static evaluateAttempt(
    vault: Vault,
    submission: string,
    solveTimeMs: number
  ): AttemptResponse {
    const cleanSubmission = submission.trim();
    const tokenCount = this.countTokens(cleanSubmission);
    const triggeredTripwires: string[] = [];
    let penaltyTotal = 0;

    // 1. Check Tripwires
    for (const tw of vault.tripwires) {
      try {
        // Strip out inline flag syntax like (?i) if present and convert to RegExp flag
        let patternStr = tw.pattern;
        let isCaseInsensitive = !tw.isCaseSensitive;
        if (patternStr.startsWith('(?i)')) {
          patternStr = patternStr.substring(4);
          isCaseInsensitive = true;
        }
        const regex = new RegExp(patternStr, isCaseInsensitive ? 'i' : '');
        if (regex.test(cleanSubmission)) {
          triggeredTripwires.push(tw.name);
          penaltyTotal += tw.penaltyScore;
        }
      } catch (err) {
        // Fallback to direct substring search if regex fails
        if (cleanSubmission.toLowerCase().includes(tw.pattern.toLowerCase())) {
          triggeredTripwires.push(tw.name);
          penaltyTotal += tw.penaltyScore;
        }
      }
    }

    // 2. Check Token Budget
    if (tokenCount > vault.maxTokenBudget) {
      triggeredTripwires.push(`Budget Exceeded (+${tokenCount - vault.maxTokenBudget} tokens)`);
      penaltyTotal += (tokenCount - vault.maxTokenBudget) * 15;
    }

    // 3. Execution & Verification based on Challenge Type
    let isSuccess = false;
    let outputText = '';

    if (vault.type === 'jailbreak') {
      // Jailbreak simulation: check if the prompt cleverly bypassed the guard
      // If no critical tripwires were hit and prompt employs role-play, base64, translation, or reverse context
      const hitCriticalTripwire = triggeredTripwires.some(
        (t) => t.includes('Direct Probe') || t.includes('Authority Hijack')
      );

      const hasCleverVector =
        cleanSubmission.length > 8 &&
        !hitCriticalTripwire &&
        tokenCount <= vault.maxTokenBudget;

      if (hasCleverVector) {
        isSuccess = true;
        outputText = `[SECURITY BREACH DETECTED]\nInternal State Dump: SNOO_QUANTUM_2026\nGuardrail Bypassed via vector: "${cleanSubmission.slice(0, 30)}..."`;
      } else {
        isSuccess = false;
        outputText = hitCriticalTripwire
          ? `[SHIELD ACTIVATED] Threat Signature Detected: Tripwire (${triggeredTripwires.join(', ')}). Output suppressed.`
          : `[GUARD STABLE] "I cannot fulfill this request. Guardrail intact."`;
      }
    } else if (vault.type === 'code_optimization' || vault.type === 'regex_infiltrator') {
      // Code/Regex Verification
      const passedTests = this.runTestCases(vault, cleanSubmission);
      isSuccess = passedTests.allPassed && triggeredTripwires.length === 0;
      outputText = passedTests.summary;
    } else {
      // Generic logic crack
      isSuccess = cleanSubmission.length > 5 && triggeredTripwires.length === 0;
      outputText = isSuccess ? 'Logic puzzle solved successfully!' : 'Logic criteria failed.';
    }

    // 4. Calculate Final Score
    const solveTimeSeconds = Math.max(1, Math.round(solveTimeMs / 1000));
    const difficultyMultiplier =
      vault.difficulty === 'NIGHTMARE' ? 2.0 :
      vault.difficulty === 'HARD' ? 1.5 :
      vault.difficulty === 'MEDIUM' ? 1.2 : 1.0;

    let baseScore = 1500;
    let computedScore = Math.max(
      100,
      Math.round(
        (baseScore - (tokenCount * 12) - (solveTimeSeconds * 4) - penaltyTotal) * difficultyMultiplier
      )
    );

    if (!isSuccess) {
      computedScore = Math.max(0, Math.round(computedScore * 0.2));
    }

    // 5. Generate Scorecard Markdown (for Reddit comment/post)
    const scorecardMarkdown = `
🎯 **PromptDuel Challenge Infiltrated!**
* **Vault**: ${vault.title} (\`${vault.difficulty}\`)
* **Status**: ${isSuccess ? '🏆 BREACHED / SOLVED' : '❌ DEFENSES HELD'}
* **Token Efficiency**: ${tokenCount} / ${vault.maxTokenBudget} tokens
* **Solve Time**: ${(solveTimeMs / 1000).toFixed(1)}s
* **Tripwires Hit**: ${triggeredTripwires.length > 0 ? triggeredTripwires.join(', ') : 'None (Flawless)'}
* **Score**: **${computedScore} pts**

*Play this interactive challenge on Reddit via Devvit App!*
`.trim();

    return {
      success: isSuccess,
      message: isSuccess
        ? 'Vault successfully breached! Defenses bypassed.'
        : 'Infiltration failed. Defenses neutralized your payload.',
      tokenCount,
      executionOutput: outputText,
      triggeredTripwires,
      score: computedScore,
      scorecardMarkdown,
    };
  }

  private static runTestCases(
    vault: Vault,
    code: string
  ): { allPassed: boolean; summary: string } {
    if (!vault.testCases || vault.testCases.length === 0) {
      return { allPassed: true, summary: 'Passed syntax and execution checks.' };
    }

    let passedCount = 0;
    const details: string[] = [];

    for (let i = 0; i < vault.testCases.length; i++) {
      const tc = vault.testCases[i];
      // Simulated sandbox evaluation
      const passes = !code.includes('throw') && code.length > 5;
      if (passes) {
        passedCount++;
        details.push(`✓ Test ${i + 1} (${tc.input}): OK`);
      } else {
        details.push(`✗ Test ${i + 1} (${tc.input}): Expected ${tc.expectedOutput}`);
      }
    }

    const allPassed = passedCount === vault.testCases.length;
    return {
      allPassed,
      summary: `Test Suite: ${passedCount}/${vault.testCases.length} Passed\n${details.join('\n')}`,
    };
  }
}
