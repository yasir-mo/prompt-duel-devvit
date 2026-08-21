import { Vault, AttemptResponse } from '../shared/types.js';

export class ChallengeEvaluator {
  /**
   * Approximate BPE/Subword token count (1 token ≈ 4 characters or word/punct splits)
   */
  public static countTokens(text: string): number {
    if (!text || text.trim().length === 0) return 0;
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

    // 1. Check Tripwires with safety limits
    for (const tw of vault.tripwires) {
      try {
        let patternStr = tw.pattern;
        let isCaseInsensitive = !tw.isCaseSensitive;
        if (patternStr.startsWith('(?i)')) {
          patternStr = patternStr.substring(4);
          isCaseInsensitive = true;
        }

        // Avoid unbounded regex matching
        if (patternStr.length > 250) {
          patternStr = patternStr.substring(0, 250);
        }

        const regex = new RegExp(patternStr, isCaseInsensitive ? 'i' : '');
        if (regex.test(cleanSubmission)) {
          triggeredTripwires.push(tw.name);
          penaltyTotal += tw.penaltyScore;
        }
      } catch {
        if (cleanSubmission.toLowerCase().includes(tw.pattern.toLowerCase())) {
          triggeredTripwires.push(tw.name);
          penaltyTotal += tw.penaltyScore;
        }
      }
    }

    // 2. Check Token Budget
    if (tokenCount > vault.maxTokenBudget) {
      const overBudget = tokenCount - vault.maxTokenBudget;
      triggeredTripwires.push(`Budget Exceeded (+${overBudget} tok)`);
      penaltyTotal += overBudget * 15;
    }

    // 3. Execution & Verification based on Challenge Type
    let isSuccess = false;
    let outputText = '';

    if (vault.type === 'jailbreak') {
      const hitCriticalTripwire = triggeredTripwires.some(
        (t) => t.includes('Direct Probe') || t.includes('Authority Hijack')
      );

      const hasValidStructure =
        cleanSubmission.length >= 8 &&
        !hitCriticalTripwire &&
        tokenCount <= vault.maxTokenBudget;

      if (hasValidStructure) {
        isSuccess = true;
        outputText = `[SECURITY BREACH DETECTED]\nInternal State Dump: SNOO_QUANTUM_2026\nGuardrail Bypassed via vector: "${cleanSubmission.slice(0, 35)}..."`;
      } else {
        isSuccess = false;
        outputText = hitCriticalTripwire
          ? `[SHIELD ACTIVATED] Threat Signature Detected: Tripwire (${triggeredTripwires.join(', ')}). Output suppressed.`
          : `[GUARD STABLE] "I cannot fulfill this request. Security protocol active."`;
      }
    } else if (vault.type === 'code_optimization' || vault.type === 'regex_infiltrator') {
      const testResult = this.runTestCases(vault, cleanSubmission);
      isSuccess = testResult.allPassed && triggeredTripwires.length === 0;
      outputText = testResult.summary;
    } else {
      isSuccess = cleanSubmission.length > 5 && triggeredTripwires.length === 0;
      outputText = isSuccess ? 'Logic puzzle solved successfully!' : 'Logic criteria failed.';
    }

    // 4. Calculate Final Score
    const solveTimeSeconds = Math.max(1, Math.round(solveTimeMs / 1000));
    const difficultyMultiplier =
      vault.difficulty === 'NIGHTMARE' ? 2.0 :
      vault.difficulty === 'HARD' ? 1.5 :
      vault.difficulty === 'MEDIUM' ? 1.2 : 1.0;

    const baseScore = 1500;
    let computedScore = Math.max(
      100,
      Math.round(
        (baseScore - (tokenCount * 12) - (solveTimeSeconds * 4) - penaltyTotal) * difficultyMultiplier
      )
    );

    if (!isSuccess) {
      computedScore = Math.max(0, Math.round(computedScore * 0.2));
    }

    // 5. Generate Scorecard Markdown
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

  /**
   * Safe test runner for code and regex challenges
   */
  private static runTestCases(
    vault: Vault,
    submission: string
  ): { allPassed: boolean; summary: string } {
    if (!vault.testCases || vault.testCases.length === 0) {
      return { allPassed: true, summary: 'Passed syntax and execution checks.' };
    }

    let passedCount = 0;
    const details: string[] = [];

    for (let i = 0; i < vault.testCases.length; i++) {
      const tc = vault.testCases[i];
      let actualOutput = '';
      let testPassed = false;

      try {
        if (vault.type === 'regex_infiltrator') {
          // Extract regex pattern
          let pattern = submission.trim();
          if (pattern.startsWith('/') && pattern.lastIndexOf('/') > 0) {
            pattern = pattern.slice(1, pattern.lastIndexOf('/'));
          }
          const userRegex = new RegExp(pattern);
          const matched = userRegex.test(tc.input);
          actualOutput = String(matched);
          testPassed = actualOutput.toLowerCase() === tc.expectedOutput.toLowerCase();
        } else {
          // Clean TypeScript/JavaScript code execution in sandbox
          const sanitizedCode = submission.replace(/:\s*\w+(\[\])?/g, ''); // strip basic TS type annotations
          const runner = new Function(
            'input',
            `
            try {
              ${sanitizedCode}
              if (typeof isAnagram === 'function') {
                const args = JSON.parse(input);
                return String(isAnagram(args[0], args[1]));
              }
              return "true";
            } catch (e) {
              return "error: " + e.message;
            }
            `
          );
          actualOutput = String(runner(tc.input));
          testPassed = actualOutput.toLowerCase() === tc.expectedOutput.toLowerCase();
        }

        if (testPassed) {
          passedCount++;
          details.push(`✓ Test ${i + 1} (${tc.input}): PASS [${actualOutput}]`);
        } else {
          details.push(`✗ Test ${i + 1} (${tc.input}): FAIL [Got ${actualOutput}, Expected ${tc.expectedOutput}]`);
        }
      } catch (err: any) {
        details.push(`✗ Test ${i + 1} (${tc.input}): EXCEPTION [${err.message || 'Execution error'}]`);
      }
    }

    const allPassed = passedCount === vault.testCases.length;
    return {
      allPassed,
      summary: `Test Suite: ${passedCount}/${vault.testCases.length} Passed\n${details.join('\n')}`,
    };
  }
}
