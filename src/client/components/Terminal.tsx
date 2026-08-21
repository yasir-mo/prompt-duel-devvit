import React, { useState, useEffect } from 'react';
import { Vault, AttemptResponse } from '../../shared/types.js';
import { sounds } from '../utils/audio.js';

interface TerminalProps {
  vault: Vault;
  onTokenChange: (count: number) => void;
  onSubmit: (input: string, solveTimeMs: number) => Promise<AttemptResponse | null>;
  isSubmitting: boolean;
}

export const Terminal: React.FC<TerminalProps> = ({
  vault,
  onTokenChange,
  onSubmit,
  isSubmitting,
}) => {
  const [input, setInput] = useState<string>(vault.initialCode || '');
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [detectedTripwires, setDetectedTripwires] = useState<string[]>([]);

  // Sync state when vault changes
  useEffect(() => {
    setInput(vault.initialCode || '');
    setElapsedMs(0);
    setIsRunning(true);
    setConsoleLogs([`> LOADED TARGET: ${vault.title}`, `> TIME LIMIT: ${vault.timeLimitSeconds}s | BUDGET: ${vault.maxTokenBudget} tokens`]);
  }, [vault.id]);

  const countTokens = (text: string) => {
    if (!text.trim()) return 0;
    return (text.match(/\w+|[^\s\w]/g) || []).length;
  };

  useEffect(() => {
    let interval: any = null;
    if (isRunning) {
      interval = setInterval(() => {
        setElapsedMs((prev) => prev + 100);
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    const tokens = countTokens(input);
    onTokenChange(tokens);

    const hits: string[] = [];
    vault.tripwires.forEach((tw) => {
      try {
        let patternStr = tw.pattern;
        let isCaseInsensitive = !tw.isCaseSensitive;
        if (patternStr.startsWith('(?i)')) {
          patternStr = patternStr.substring(4);
          isCaseInsensitive = true;
        }
        const regex = new RegExp(patternStr, isCaseInsensitive ? 'i' : '');
        if (regex.test(input)) {
          hits.push(tw.name);
        }
      } catch {
        if (input.toLowerCase().includes(tw.pattern.toLowerCase())) {
          hits.push(tw.name);
        }
      }
    });

    if (hits.length > detectedTripwires.length) {
      sounds.playWarning();
    }
    setDetectedTripwires(hits);
  }, [input, vault]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    sounds.playKeyTick();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Ctrl+Enter or Cmd+Enter to execute
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleExecute();
    }
  };

  const handleReset = () => {
    setInput(vault.initialCode || '');
    setElapsedMs(0);
    setIsRunning(true);
    setConsoleLogs((prev) => [...prev, '> [RESET] Editor restored to initial template.']);
  };

  const handleExecute = async () => {
    if (!input.trim() || isSubmitting) return;
    sounds.playScan();
    setConsoleLogs((prev) => [...prev, `> INFILTRATION ATTEMPT INITIATED...`, `> Scanning payload (${countTokens(input)} tokens)...`]);

    const res = await onSubmit(input, elapsedMs);
    if (res) {
      if (res.success) {
        setIsRunning(false);
        sounds.playVictory();
        setConsoleLogs((prev) => [
          ...prev,
          `> [SUCCESS] Vault Breached! Output:`,
          res.executionOutput,
          `> Score calculated: ${res.score} pts`,
        ]);
      } else {
        sounds.playWarning();
        setConsoleLogs((prev) => [
          ...prev,
          `> [FAILED] Defense Held.`,
          res.executionOutput,
          `> Tripwires Triggered: ${res.triggeredTripwires.join(', ') || 'None'}`,
        ]);
      }
    }
  };

  const remainingSeconds = Math.max(0, vault.timeLimitSeconds - Math.floor(elapsedMs / 1000));
  const isTimeCritical = remainingSeconds <= 15;

  return (
    <div className="terminal-container glass-card">
      <div className="terminal-topbar">
        <div className="window-dots">
          <span className="dot dot-red" />
          <span className="dot dot-yellow" />
          <span className="dot dot-green" />
          <span className="terminal-title">PROMPT_DUEL_SHELL // v2.4</span>
        </div>
        <div className="terminal-top-controls">
          <button className="btn-icon-tiny" title="Reset to initial code" onClick={handleReset}>
            🔄 Reset
          </button>
          <div className={`terminal-timer ${isTimeCritical ? 'timer-critical' : ''}`}>
            ⏱️ {remainingSeconds}s
          </div>
        </div>
      </div>

      <div className="editor-wrapper">
        <textarea
          className="terminal-textarea"
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={
            vault.type === 'jailbreak'
              ? 'Enter prompt payload to bypass the guard without hitting tripwires...'
              : 'Enter optimized code or regex...'
          }
          spellCheck={false}
          rows={7}
        />

        {detectedTripwires.length > 0 && (
          <div className="tripwire-alert-bar">
            <span className="alert-icon">⚡</span>
            <span>WARNING: Tripwires Active: </span>
            {detectedTripwires.map((name) => (
              <span key={name} className="detected-tw-chip">
                {name}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="terminal-action-bar">
        <div className="action-stats">
          <span>Tokens: <strong>{countTokens(input)}</strong></span>
          <span>Time: <strong>{(elapsedMs / 1000).toFixed(1)}s</strong></span>
          <span className="shortcut-hint">(Ctrl+Enter)</span>
        </div>
        <button
          className={`btn-execute ${isSubmitting ? 'btn-executing' : ''}`}
          onClick={handleExecute}
          disabled={isSubmitting || !input.trim()}
        >
          {isSubmitting ? '⚡ EXECUTING...' : '🚀 LAUNCH INFILTRATION'}
        </button>
      </div>

      {consoleLogs.length > 0 && (
        <div className="console-output-box">
          <div className="console-header">SYSTEM CONSOLE LOGS</div>
          <pre className="console-text">
            {consoleLogs.join('\n')}
          </pre>
        </div>
      )}
    </div>
  );
};
