-- Turtlee.Ai Database Schema (PostgreSQL)

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT,
    role TEXT DEFAULT 'user', -- 'user', 'admin'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Scans Table
CREATE TABLE IF NOT EXISTS scans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    content_type TEXT NOT NULL, -- 'text', 'image', 'video', 'audio'
    risk_score FLOAT NOT NULL,
    uncertainty FLOAT NOT NULL,
    risk_level TEXT NOT NULL, -- 'SAFE', 'LOW_RISK', 'SUSPICIOUS', 'HIGH_RISK', 'UNCERTAIN'
    explanation TEXT,
    reason_codes TEXT[],
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Evidence Table
CREATE TABLE IF NOT EXISTS evidence (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scan_id UUID REFERENCES scans(id) ON DELETE CASCADE,
    modality TEXT NOT NULL,
    score FLOAT NOT NULL,
    confidence FLOAT NOT NULL,
    uncertainty FLOAT NOT NULL,
    explanation TEXT,
    reason_codes TEXT[],
    saliency_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Settings Table
CREATE TABLE IF NOT EXISTS user_settings (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    compute_budget INTEGER DEFAULT 100,
    escalation_threshold FLOAT DEFAULT 0.5,
    uncertainty_threshold FLOAT DEFAULT 0.4,
    privacy_mode BOOLEAN DEFAULT TRUE,
    cloud_escalation_enabled BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indices
CREATE INDEX IF NOT EXISTS idx_scans_user_id ON scans(user_id);
CREATE INDEX IF NOT EXISTS idx_scans_risk_level ON scans(risk_level);
CREATE INDEX IF NOT EXISTS idx_evidence_scan_id ON evidence(scan_id);
