import { describe, it, expect, vi } from 'vitest';
import { BEAMIPlusPlusEngine } from './BEAMIPlusPlusEngine';
import { Modality, RiskLevel } from '../../shared/types';

// Mock GeminiService
vi.mock('./GeminiService', () => {
  return {
    GeminiService: vi.fn().mockImplementation(() => {
      return {
        analyzeContent: vi.fn().mockResolvedValue('Risk Score: 0.1\nExplanation: Content is safe.'),
        factCheck: vi.fn().mockResolvedValue('Veracity: True')
      };
    })
  };
});

describe('BEAMIPlusPlusEngine', () => {
  const config = {
    computeBudget: 100,
    escalationThreshold: 0.5,
    uncertaintyThreshold: 0.4,
    privacyMode: true,
    cloudEscalationEnabled: true
  };

  it('should process a safe text input', async () => {
    const engine = new BEAMIPlusPlusEngine(config);
    const result = await engine.process({
      type: Modality.TEXT,
      data: 'This is a normal news article about the weather.',
      metadata: { source: 'reputable-source.com' }
    });

    expect(result.riskLevel).toBeDefined();
    expect(result.evidence.length).toBeGreaterThanOrEqual(2);
  });

  it('should correctly map scores to risk levels', () => {
    const engine = new BEAMIPlusPlusEngine(config) as any;
    expect(engine.mapScoreToRisk(0.1)).toBe(RiskLevel.SAFE);
    expect(engine.mapScoreToRisk(0.3)).toBe(RiskLevel.LOW_RISK);
    expect(engine.mapScoreToRisk(0.6)).toBe(RiskLevel.SUSPICIOUS);
    expect(engine.mapScoreToRisk(0.8)).toBe(RiskLevel.HIGH_RISK);
    expect(engine.mapScoreToRisk(0.95)).toBe(RiskLevel.UNCERTAIN);
  });
});
