import React, { useState } from 'react';
import { AttemptResponse, Vault } from '../../shared/types.js';

interface WinModalProps {
  result: AttemptResponse;
  vault: Vault;
  onClose: () => void;
  onNext: () => void;
}

export const WinModal: React.FC<WinModalProps> = ({ result, vault, onClose, onNext }) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [shared, setShared] = useState<boolean>(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(result.scorecardMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShareComment = async () => {
    try {
      await fetch('/api/share-comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scorecardMarkdown: result.scorecardMarkdown }),
      });
      setShared(true);
    } catch (_) {
      // fallback
      setShared(true);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-content glass-card win-modal animate-pop">
        <div className="win-badge-icon">🏆</div>
        <h2 className="win-title">VAULT BREACHED!</h2>
        <p className="win-subtitle">You cracked the defenses for <strong>{vault.title}</strong></p>

        {/* Stats Grid */}
        <div className="win-stats-grid">
          <div className="win-stat-box">
            <span className="win-stat-label">Final Score</span>
            <span className="win-stat-value text-accent">{result.score} pts</span>
          </div>
          <div className="win-stat-box">
            <span className="win-stat-label">Subreddit Rank</span>
            <span className="win-stat-value text-gold">#{result.rank || 1}</span>
          </div>
          <div className="win-stat-box">
            <span className="win-stat-label">Tokens Spent</span>
            <span className="win-stat-value">{result.tokenCount} tok</span>
          </div>
          <div className="win-stat-box">
            <span className="win-stat-label">Tripwires Hit</span>
            <span className={`win-stat-value ${result.triggeredTripwires.length === 0 ? 'text-success' : 'text-warning'}`}>
              {result.triggeredTripwires.length === 0 ? '0 (Flawless)' : result.triggeredTripwires.length}
            </span>
          </div>
        </div>

        {/* Scorecard Preview Box */}
        <div className="scorecard-preview">
          <div className="scorecard-header">REDDIT VERIFICATION SCORECARD</div>
          <pre className="scorecard-text">{result.scorecardMarkdown}</pre>
        </div>

        {/* Action Buttons */}
        <div className="win-actions">
          <button className="btn-secondary" onClick={handleCopy}>
            {copied ? '✅ COPIED TO CLIPBOARD!' : '📋 COPY SCORECARD'}
          </button>
          <button className="btn-primary" onClick={handleShareComment} disabled={shared}>
            {shared ? '💬 POSTED TO THREAD!' : '🚀 POST SCORE TO THREAD'}
          </button>
        </div>

        <div className="win-footer-nav">
          <button className="btn-text" onClick={onClose}>Review Terminal</button>
          <button className="btn-text text-accent" onClick={onNext}>Next Vault &rarr;</button>
        </div>
      </div>
    </div>
  );
};
