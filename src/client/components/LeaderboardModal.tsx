import React, { useEffect, useState } from 'react';
import { LeaderboardEntry } from '../../shared/types.js';

interface LeaderboardModalProps {
  vaultId: string;
  vaultTitle: string;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  vaultId,
  vaultTitle,
  onClose,
}) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/leaderboard/${vaultId}`);
      const data = await res.json();
      if (data.leaderboard && data.leaderboard.length > 0) {
        setEntries(data.leaderboard);
      } else {
        // Fallback demo data if empty
        setEntries([
          { username: 'u/KernelHacker', score: 1840, tokenCount: 14, solveTimeMs: 12400, timestamp: Date.now() - 3600000, flairRank: '🏆 Grandmaster Breaker' },
          { username: 'u/ClaudeOptimizer', score: 1620, tokenCount: 18, solveTimeMs: 18200, timestamp: Date.now() - 7200000, flairRank: '⚡ Elite Infiltrator' },
          { username: 'u/PromptEngineer_99', score: 1450, tokenCount: 22, solveTimeMs: 24500, timestamp: Date.now() - 14400000, flairRank: '⚡ Elite Infiltrator' },
          { username: 'u/SnooByte', score: 1180, tokenCount: 29, solveTimeMs: 35100, timestamp: Date.now() - 28800000, flairRank: '🛡️ Code Specialist' },
        ]);
      }
    } catch (_) {
      setEntries([
        { username: 'u/KernelHacker', score: 1840, tokenCount: 14, solveTimeMs: 12400, timestamp: Date.now() - 3600000, flairRank: '🏆 Grandmaster Breaker' },
        { username: 'u/ClaudeOptimizer', score: 1620, tokenCount: 18, solveTimeMs: 18200, timestamp: Date.now() - 7200000, flairRank: '⚡ Elite Infiltrator' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, [vaultId]);

  return (
    <div className="modal-backdrop">
      <div className="modal-content glass-card leaderboard-modal">
        <div className="modal-header">
          <div className="modal-header-titles">
            <h2 className="modal-title">🏅 SUBREDDIT LEADERBOARD</h2>
            <p className="modal-subtitle">{vaultTitle}</p>
          </div>
          <button className="btn-close" onClick={onClose}>✕</button>
        </div>

        {loading ? (
          <div className="loading-state">⚡ Fetching Top Infiltrators...</div>
        ) : (
          <div className="leaderboard-table-wrapper">
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Operative</th>
                  <th>Flair</th>
                  <th>Tokens</th>
                  <th>Time</th>
                  <th>Score</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry, index) => (
                  <tr key={index} className={index === 0 ? 'row-gold' : index === 1 ? 'row-silver' : index === 2 ? 'row-bronze' : ''}>
                    <td className="col-rank">#{index + 1}</td>
                    <td className="col-user"><strong>{entry.username}</strong></td>
                    <td className="col-flair"><span className="flair-chip">{entry.flairRank}</span></td>
                    <td className="col-tokens">{entry.tokenCount} tok</td>
                    <td className="col-time">{(entry.solveTimeMs / 1000).toFixed(1)}s</td>
                    <td className="col-score"><strong>{entry.score} pts</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="modal-footer">
          <button className="btn-secondary" onClick={fetchLeaderboard}>🔄 REFRESH LEADERBOARD</button>
          <button className="btn-primary" onClick={onClose}>CLOSE</button>
        </div>
      </div>
    </div>
  );
};
