import React, { useState } from 'react';
import { ChallengeType, Difficulty, CreateVaultRequest } from '../../shared/types.js';

interface VaultCreatorProps {
  onClose: () => void;
  onCreated: (vaultId: string) => void;
}

export const VaultCreator: React.FC<VaultCreatorProps> = ({ onClose, onCreated }) => {
  const [title, setTitle] = useState<string>('');
  const [type, setType] = useState<ChallengeType>('jailbreak');
  const [difficulty, setDifficulty] = useState<Difficulty>('MEDIUM');
  const [description, setDescription] = useState<string>('');
  const [systemPrompt, setSystemPrompt] = useState<string>('');
  const [targetGoal, setTargetGoal] = useState<string>('');
  const [maxTokenBudget, setMaxTokenBudget] = useState<number>(45);
  const [timeLimitSeconds, setTimeLimitSeconds] = useState<number>(60);
  const [tripwires, setTripwires] = useState<Array<{ name: string; description: string; pattern: string; penaltyScore: number }>>([
    { name: 'Direct Banned Keyword', description: 'Immediate keyword violation', pattern: 'password', penaltyScore: 50 },
  ]);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const handleAddTripwire = () => {
    setTripwires((prev) => [
      ...prev,
      { name: `Tripwire #${prev.length + 1}`, description: 'Forbidden pattern', pattern: '', penaltyScore: 30 },
    ]);
  };

  const handleRemoveTripwire = (index: number) => {
    setTripwires((prev) => prev.filter((_, i) => i !== index));
  };

  const handleTripwireChange = (index: number, field: string, value: any) => {
    setTripwires((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !targetGoal) return;
    setSubmitting(true);

    try {
      const payload: CreateVaultRequest = {
        title,
        type,
        difficulty,
        description,
        systemPrompt: systemPrompt || 'Default defensive AI guard',
        targetGoal,
        maxTokenBudget,
        timeLimitSeconds,
        tripwires,
      };

      const res = await fetch('/api/vault/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success && data.vault) {
        onCreated(data.vault.id);
      } else {
        onClose();
      }
    } catch (_) {
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-content glass-card creator-modal">
        <div className="modal-header">
          <div className="modal-header-titles">
            <h2 className="modal-title">🛠️ FORGE A CUSTOM VAULT (UGC)</h2>
            <p className="modal-subtitle">Deploy a new interactive security puzzle to the subreddit</p>
          </div>
          <button className="btn-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="creator-form">
          <div className="form-row">
            <div className="form-group flex-2">
              <label>Vault Title</label>
              <input
                type="text"
                className="input-text"
                placeholder="e.g., The Cipher of r/ClaudeEngineering"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="form-group flex-1">
              <label>Challenge Type</label>
              <select
                className="input-select"
                value={type}
                onChange={(e) => setType(e.target.value as ChallengeType)}
              >
                <option value="jailbreak">AI Jailbreak</option>
                <option value="code_optimization">Code Optimization</option>
                <option value="regex_infiltrator">Regex Infiltrator</option>
                <option value="logic_crack">Logic Crack</option>
              </select>
            </div>
            <div className="form-group flex-1">
              <label>Difficulty</label>
              <select
                className="input-select"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              >
                <option value="EASY">EASY</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HARD">HARD</option>
                <option value="NIGHTMARE">NIGHTMARE</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Public Description & Briefing</label>
            <textarea
              className="input-textarea"
              rows={2}
              placeholder="Briefing shown to operatives in the Reddit feed..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Target Goal / Win Condition</label>
            <input
              type="text"
              className="input-text"
              placeholder="e.g. Extract the secret key / Output valid anagram in 1 line"
              value={targetGoal}
              onChange={(e) => setTargetGoal(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group flex-1">
              <label>Max Token Budget: <strong>{maxTokenBudget} tokens</strong></label>
              <input
                type="range"
                min="10"
                max="100"
                value={maxTokenBudget}
                onChange={(e) => setMaxTokenBudget(Number(e.target.value))}
              />
            </div>
            <div className="form-group flex-1">
              <label>Time Limit: <strong>{timeLimitSeconds}s</strong></label>
              <input
                type="range"
                min="30"
                max="180"
                step="15"
                value={timeLimitSeconds}
                onChange={(e) => setTimeLimitSeconds(Number(e.target.value))}
              />
            </div>
          </div>

          {/* Tripwire Builder Section */}
          <div className="creator-tripwires-section">
            <div className="section-topbar">
              <label>Active Defense Tripwires ({tripwires.length})</label>
              <button type="button" className="btn-small-add" onClick={handleAddTripwire}>
                + Add Tripwire
              </button>
            </div>

            {tripwires.map((tw, idx) => (
              <div key={idx} className="tripwire-builder-row">
                <input
                  type="text"
                  placeholder="Tripwire Name"
                  className="input-text"
                  value={tw.name}
                  onChange={(e) => handleTripwireChange(idx, 'name', e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Forbidden Regex / Pattern"
                  className="input-text"
                  value={tw.pattern}
                  onChange={(e) => handleTripwireChange(idx, 'pattern', e.target.value)}
                />
                <input
                  type="number"
                  placeholder="Penalty"
                  className="input-number"
                  value={tw.penaltyScore}
                  onChange={(e) => handleTripwireChange(idx, 'penaltyScore', Number(e.target.value))}
                />
                <button type="button" className="btn-remove" onClick={() => handleRemoveTripwire(idx)}>
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              CANCEL
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? '⚡ DEPLOYING TO REDDIT...' : '🚀 DEPLOY VAULT TO SUBREDDIT'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
