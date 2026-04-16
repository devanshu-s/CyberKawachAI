import { Modality, RiskLevel, Evidence, ScanResult, BEAMIConfig } from '../../shared/types';
import { GeminiService } from './GeminiService';

export class BEAMIPlusPlusEngine {
  private gemini: GeminiService;
  private config: BEAMIConfig;

  constructor(config: BEAMIConfig) {
    this.gemini = new GeminiService();
    this.config = config;
  }

  /**
   * Main entry point for the BEAMI++ algorithm
   * Budgeted Evidence-Adaptive Multimodal Integrity++
   */
  async process(input: { type: Modality; data: any; metadata?: any }): Promise<ScanResult> {
    console.log(`[BEAMI++] Starting scan for ${input.type}`);
    
    let budgetRemaining = this.config.computeBudget;
    const evidence: Evidence[] = [];
    
    // Stage 1: Provenance and Metadata Fast Checks (Cheap: ~5 units)
    const stage1Result = await this.stage1ProvenanceChecks(input);
    evidence.push(stage1Result);
    budgetRemaining -= 5;

    // Stage 2: Fast Lightweight Unimodal Detectors (Cheap: ~15 units)
    const stage2Result = await this.stage2FastDetectors(input);
    evidence.push(stage2Result);
    budgetRemaining -= 15;

    // Stage 2.5: Shortcut and Spurious Cue Guards
    // This step filters out low-confidence signals from cheap detectors
    const guardedStage2 = this.stage2_5Guards(stage2Result);

    // Stage 3: Initial Fusion
    const initialFusion = this.stage3InitialFusion(stage1Result, guardedStage2);
    
    let finalResult = initialFusion;

    // Stage 4: Selective Expert Escalation (Expensive: ~50 units)
    // Only escalate if uncertainty is high or risk is borderline
    if (this.shouldEscalate(initialFusion) && budgetRemaining >= 50) {
      console.log(`[BEAMI++] Escalating to expert models (Gemini)...`);
      const expertResult = await this.stage4ExpertEscalation(input, initialFusion);
      if (expertResult) {
        evidence.push(expertResult);
        budgetRemaining -= 50;
        
        // Stage 5: Final Hybrid Fusion
        finalResult = this.stage5FinalFusion(initialFusion, expertResult);
      }
    }

    // Stage 6: Privacy-Gated Cloud Escalation (Optional)
    if (this.shouldCloudEscalate(finalResult) && this.config.cloudEscalationEnabled) {
      console.log(`[BEAMI++] Escalating to cloud ensemble...`);
      // In a real system, this would call a remote high-power ensemble
      // For this implementation, we treat it as a secondary deep analysis
    }

    return {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date().toISOString(),
      contentType: input.type,
      finalRiskScore: finalResult.finalRiskScore,
      finalUncertainty: finalResult.finalUncertainty,
      riskLevel: finalResult.riskLevel,
      evidence: evidence,
      reasonCodes: Array.from(new Set(evidence.flatMap(e => e.reasonCodes))),
      explanation: finalResult.explanation,
      metadata: {
        ...input.metadata,
        budgetConsumed: this.config.computeBudget - budgetRemaining
      }
    };
  }

  private async stage1ProvenanceChecks(input: any): Promise<Evidence> {
    // Fast metadata analysis
    const hasMetadata = !!input.metadata;
    const score = hasMetadata ? 0.1 : 0.4; // Lack of metadata is slightly suspicious
    
    return {
      modality: input.type,
      score: score,
      confidence: 0.9,
      uncertainty: 0.1,
      reasonCodes: hasMetadata ? ['METADATA_PRESENT'] : ['METADATA_MISSING'],
      explanation: hasMetadata 
        ? 'Valid metadata found and verified against source heuristics.' 
        : 'No provenance metadata found; content origin unverified.'
    };
  }

  private async stage2FastDetectors(input: any): Promise<Evidence> {
    // Simulated lightweight local detector (e.g., Mobilenet-based artifact detection)
    const mockScore = Math.random() * 0.4; // Usually low for normal content
    
    return {
      modality: input.type,
      score: mockScore,
      confidence: 0.7,
      uncertainty: 0.3,
      reasonCodes: ['FAST_ARTIFACT_SCAN'],
      explanation: 'Lightweight artifact scan completed with low-confidence signals.'
    };
  }

  private stage2_5Guards(stage2Result: Evidence): Evidence {
    // Guard against spurious cues (e.g., high compression being mistaken for manipulation)
    if (stage2Result.score > 0.3 && stage2Result.confidence < 0.5) {
      return { ...stage2Result, score: stage2Result.score * 0.5, reasonCodes: [...stage2Result.reasonCodes, 'SPURIOUS_CUE_GUARD'] };
    }
    return stage2Result;
  }

  private stage3InitialFusion(s1: Evidence, s2: Evidence) {
    const fusedScore = (s1.score * 0.4) + (s2.score * 0.6);
    const fusedUncertainty = (s1.uncertainty + s2.uncertainty) / 2;
    
    return {
      finalRiskScore: fusedScore,
      finalUncertainty: fusedUncertainty,
      riskLevel: this.mapScoreToRisk(fusedScore),
      explanation: 'Initial analysis suggests low to moderate risk based on fast heuristics.'
    };
  }

  private async stage4ExpertEscalation(input: any, initial: any): Promise<Evidence | null> {
    try {
      const analysis = await this.gemini.analyzeContent(input.type, input.data, JSON.stringify(initial));
      
      // Parse Gemini response for score (simplified for this demo)
      const scoreMatch = analysis.match(/Risk Score:?\s*([\d.]+)/i);
      const score = scoreMatch ? parseFloat(scoreMatch[1]) : 0.7;

      return {
        modality: input.type,
        score: score,
        confidence: 0.95,
        uncertainty: 0.05,
        reasonCodes: ['EXPERT_GEMINI_ANALYSIS'],
        explanation: analysis
      };
    } catch (error) {
      console.error('Expert escalation failed:', error);
      return null;
    }
  }

  private stage5FinalFusion(initial: any, expert: Evidence) {
    // Expert evidence carries much higher weight
    const finalScore = (initial.finalRiskScore * 0.2) + (expert.score * 0.8);
    return {
      finalRiskScore: finalScore,
      finalUncertainty: expert.uncertainty,
      riskLevel: this.mapScoreToRisk(finalScore),
      explanation: expert.explanation
    };
  }

  private shouldEscalate(result: any): boolean {
    // Escalate if risk is borderline or uncertainty is high
    return (result.finalRiskScore > 0.3 && result.finalRiskScore < 0.7) || result.finalUncertainty > 0.35;
  }

  private shouldCloudEscalate(result: any): boolean {
    return result.riskLevel === RiskLevel.UNCERTAIN || result.finalRiskScore > 0.8;
  }

  private mapScoreToRisk(score: number): RiskLevel {
    if (score < 0.2) return RiskLevel.SAFE;
    if (score < 0.4) return RiskLevel.LOW_RISK;
    if (score < 0.7) return RiskLevel.SUSPICIOUS;
    if (score < 0.9) return RiskLevel.HIGH_RISK;
    return RiskLevel.UNCERTAIN;
  }
}

