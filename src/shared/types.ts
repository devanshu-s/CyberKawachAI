/**
 * Shared types for Turtlee.Ai
 */

export enum Modality {
  TEXT = 'text',
  IMAGE = 'image',
  VIDEO = 'video',
  AUDIO = 'audio',
  MULTIMODAL = 'multimodal'
}

export enum RiskLevel {
  SAFE = 'SAFE',
  LOW_RISK = 'LOW RISK',
  SUSPICIOUS = 'SUSPICIOUS',
  HIGH_RISK = 'HIGH RISK',
  UNCERTAIN = 'UNCERTAIN'
}

export interface Evidence {
  modality: Modality;
  score: number; // 0 to 1
  confidence: number; // 0 to 1
  uncertainty: number; // 0 to 1
  reasonCodes: string[];
  explanation: string;
  saliencyRegions?: any[];
}

export interface ScanResult {
  id: string;
  timestamp: string;
  contentType: Modality;
  finalRiskScore: number;
  finalUncertainty: number;
  riskLevel: RiskLevel;
  evidence: Evidence[];
  reasonCodes: string[];
  explanation: string;
  metadata: Record<string, any>;
}

export interface BEAMIConfig {
  computeBudget: number;
  escalationThreshold: number;
  uncertaintyThreshold: number;
  privacyMode: boolean;
  cloudEscalationEnabled: boolean;
}
