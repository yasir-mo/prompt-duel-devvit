import React from 'react';
import { Vault } from '../../shared/types.js';

interface TripwireRadarProps {
  vault: Vault;
  currentTokens: number;
}

export const TripwireRadar: React.FC<TripwireRadarProps> = ({ vault, currentTokens }) => {
  const tokenRatio = Math.min(1, currentTokens / vault.maxTokenBudget);
  const isOverBudget = currentTokens > vault.maxTokenBudget;

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'NIGHTMARE': return 'var(--color-danger)';
      case 'HARD': return 'var(--color-warning)';
      case 'MEDIUM': return 'var(--color-info)';
      default: return 'var(--color-success)';
    }
  };

  return (
    <div className="radar-container glass-card">
      <div className="radar-header">
        <div className="vault-meta">
          <span 
            className="difficulty-badge" 
            style={{ borderColor: getDifficultyColor(vault.difficulty), color: getDifficultyColor(vault.difficulty) }}
          >
            {vault.difficulty}
          </span>
          <span className="challenge-type-badge">{vault.type.toUpperCase().replace('_', ' ')}</span>
        </div>
        <div className="creator-tag">
          Created by <strong>{vault.creatorUsername}</strong>
        </div>
      </div>

      <h2 className="vault-title">{vault.title}</h2>
      <p className="vault-description">{vault.description}</p>

      <div className="target-box">
        <div className="target-label">🎯 PRIMARY OBJECTIVE</div>
        <div className="target-value">{vault.targetGoal}</div>
      </div>

      {/* Token Budget Gauge */}
      <div className="budget-gauge-wrapper">
        <div className="budget-labels">
          <span>Token Budget</span>
          <span className={isOverBudget ? 'text-danger' : 'text-accent'}>
            <strong>{currentTokens}</strong> / {vault.maxTokenBudget} tok
          </span>
        </div>
        <div className="progress-bar-bg">
          <div 
            className={`progress-bar-fill ${isOverBudget ? 'fill-danger' : ''}`}
            style={{ width: `${tokenRatio * 100}%` }}
          />
        </div>
      </div>

      {/* Active Tripwires HUD */}
      <div className="tripwires-section">
        <div className="tripwire-title">
          <span className="radar-ping" />
          <span>ACTIVE DEFENSE TRIPWIRES ({vault.tripwires.length})</span>
        </div>
        <div className="tripwire-grid">
          {vault.tripwires.map((tw) => (
            <div key={tw.id} className="tripwire-card">
              <div className="tw-top">
                <span className="tw-name">⚠️ {tw.name}</span>
                <span className="tw-penalty">-{tw.penaltyScore} pts</span>
              </div>
              <div className="tw-desc">{tw.description}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
