import React, { useState, useEffect, useRef } from 'react';
import { Vault, AttemptResponse } from '../shared/types.js';
import { TripwireRadar } from './components/TripwireRadar.js';
import { Terminal } from './components/Terminal.js';
import { WinModal } from './components/WinModal.js';
import { LeaderboardModal } from './components/LeaderboardModal.js';
import { VaultCreator } from './components/VaultCreator.js';
import { ParticleSystem } from './utils/particles.js';
import { sounds } from './utils/audio.js';
import { DEFAULT_CHALLENGES } from '../server/challenges.js';

export const App: React.FC = () => {
  const [vaults, setVaults] = useState<Vault[]>(DEFAULT_CHALLENGES);
  const [activeVaultIndex, setActiveVaultIndex] = useState<number>(0);
  const [currentTokens, setCurrentTokens] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [attemptResult, setAttemptResult] = useState<AttemptResponse | null>(null);
  const [solvedVaultIds, setSolvedVaultIds] = useState<string[]>([]);
  const [isMuted, setIsMuted] = useState<boolean>(sounds.getIsMuted());
  const [theme, setTheme] = useState<string>('cyberpunk');

  // Modals
  const [showWinModal, setShowWinModal] = useState<boolean>(false);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [showCreator, setShowCreator] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ParticleSystem | null>(null);

  // Initialize Particle Canvas & Saved Solves
  useEffect(() => {
    if (canvasRef.current) {
      particlesRef.current = new ParticleSystem(canvasRef.current);
    }
    const saved = localStorage.getItem('prompt_duel_solved_vaults');
    if (saved) {
      try {
        setSolvedVaultIds(JSON.parse(saved));
      } catch (_) {}
    }
  }, []);

  const fetchVaults = async () => {
    try {
      const res = await fetch('/api/vaults');
      const data = await res.json();
      if (data.vaults && data.vaults.length > 0) {
        setVaults(data.vaults);
      }
    } catch (_) {
      // fallback
    }
  };

  useEffect(() => {
    fetchVaults();
  }, []);

  const activeVault = vaults[activeVaultIndex] || DEFAULT_CHALLENGES[0];

  const handleToggleSound = () => {
    const nextMute = sounds.toggleMute();
    setIsMuted(nextMute);
  };

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  const handleSubmitAttempt = async (
    input: string,
    solveTimeMs: number
  ): Promise<AttemptResponse | null> => {
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/attempt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vaultId: activeVault.id,
          promptOrCode: input,
          clientSolveTimeMs: solveTimeMs,
        }),
      });

      const data: AttemptResponse = await res.json();
      setAttemptResult(data);

      if (data.success) {
        if (particlesRef.current && canvasRef.current) {
          const rect = canvasRef.current.getBoundingClientRect();
          particlesRef.current.explode(rect.width / 2, rect.height / 3, 100);
        }

        // Save solved status
        if (!solvedVaultIds.includes(activeVault.id)) {
          const updated = [...solvedVaultIds, activeVault.id];
          setSolvedVaultIds(updated);
          localStorage.setItem('prompt_duel_solved_vaults', JSON.stringify(updated));
        }

        setShowWinModal(true);
      }
      return data;
    } catch (err) {
      console.error(err);
      return null;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextVault = () => {
    setShowWinModal(false);
    setActiveVaultIndex((prev) => (prev + 1) % vaults.length);
  };

  const handleVaultCreated = (newVaultId: string) => {
    setShowCreator(false);
    fetchVaults().then(() => {
      const idx = vaults.findIndex((v) => v.id === newVaultId);
      if (idx !== -1) setActiveVaultIndex(idx);
    });
  };

  return (
    <div className={`app-container theme-${theme}`}>
      {/* Background Particle Canvas */}
      <canvas ref={canvasRef} className="particle-canvas" />

      {/* Header */}
      <header className="app-header">
        <div className="header-brand">
          <span className="brand-logo">🛡️</span>
          <div>
            <h1 className="brand-title">PROMPT_DUEL</h1>
            <span className="brand-tagline">Reddit AI Security & Code Arena</span>
          </div>
        </div>

        <div className="header-actions">
          {/* Theme Selector */}
          <select
            className="vault-select-pill theme-selector"
            value={theme}
            onChange={(e) => handleThemeChange(e.target.value)}
          >
            <option value="cyberpunk">⚡ Neon Cyan</option>
            <option value="matrix">🟢 Matrix Green</option>
            <option value="reddit">🔥 Reddit Orange</option>
          </select>

          {/* Sound Toggle */}
          <button
            className="btn-nav btn-icon"
            onClick={handleToggleSound}
            title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {isMuted ? '🔇' : '🔊'}
          </button>

          {/* Vault Selector Dropdown with Solved status */}
          <select
            className="vault-select-pill"
            value={activeVaultIndex}
            onChange={(e) => setActiveVaultIndex(Number(e.target.value))}
          >
            {vaults.map((v, i) => (
              <option key={v.id} value={i}>
                {solvedVaultIds.includes(v.id) ? '✓ ' : ''}[{v.difficulty}] {v.title}
              </option>
            ))}
          </select>

          <button className="btn-nav" onClick={() => setShowLeaderboard(true)}>
            🏅 Leaderboard
          </button>
          <button className="btn-nav btn-accent-nav" onClick={() => setShowCreator(true)}>
            🛠️ Forge Vault
          </button>
        </div>
      </header>

      {/* Main Duel Grid */}
      <main className="main-content-grid">
        <section className="left-column">
          <TripwireRadar vault={activeVault} currentTokens={currentTokens} />
        </section>

        <section className="right-column">
          <Terminal
            vault={activeVault}
            onTokenChange={setCurrentTokens}
            onSubmit={handleSubmitAttempt}
            isSubmitting={isSubmitting}
          />
        </section>
      </main>

      {/* Modals */}
      {showWinModal && attemptResult && (
        <WinModal
          result={attemptResult}
          vault={activeVault}
          onClose={() => setShowWinModal(false)}
          onNext={handleNextVault}
        />
      )}

      {showLeaderboard && (
        <LeaderboardModal
          vaultId={activeVault.id}
          vaultTitle={activeVault.title}
          onClose={() => setShowLeaderboard(false)}
        />
      )}

      {showCreator && (
        <VaultCreator
          onClose={() => setShowCreator(false)}
          onCreated={handleVaultCreated}
        />
      )}
    </div>
  );
};
