# Turtlee.Ai Architecture

## System Architecture
```mermaid
graph TD
    User[User Device] --> FE[Frontend Dashboard]
    User --> EXT[Browser Extension]
    User --> DSK[Desktop Agent]
    User --> MOB[Mobile App]

    FE --> GW[API Gateway / Express]
    EXT --> GW
    DSK --> GW
    MOB --> GW

    GW --> BEAMI[BEAMI++ Engine]
    
    subgraph BEAMI++ Pipeline
        BEAMI --> S1[Stage 1: Provenance]
        S1 --> S2[Stage 2: Fast Detectors]
        S2 --> S3[Stage 3: Initial Fusion]
        S3 --> S4[Stage 4: Expert Escalation]
        S4 --> S5[Stage 5: Final Fusion]
        S5 --> S6[Stage 6: Cloud Escalation]
    end

    S4 --> GEMINI[Gemini API / Expert Models]
    S6 --> CLOUD[Cloud Ensemble]
    
    GW --> DB[(PostgreSQL)]
    GW --> REDIS[(Redis Cache)]
```

## BEAMI++ Decision Flow
```mermaid
flowchart TD
    Start[Input Media] --> S1{Provenance Check}
    S1 --> S2[Fast Lightweight Detectors]
    S2 --> S3[Initial Fusion]
    S3 --> S3_1{Risk > Threshold?}
    S3_1 -- No --> Safe[Return SAFE]
    S3_1 -- Yes --> S4[Expert Escalation]
    S4 --> S5[Final Hybrid Fusion]
    S5 --> S5_1{Uncertain?}
    S5_1 -- No --> Result[Return Result]
    S5_1 -- Yes --> S6[Cloud Escalation]
    S6 --> Final[Final Decision]
```

## Setup Instructions
1. `npm install`
2. `npm run dev` (Starts Express + Vite)
3. Configure `GEMINI_API_KEY` in `.env`

## Project Structure
- `/src/server`: Backend logic and BEAMI++ engine.
- `/src/client`: React dashboard.
- `/src/shared`: Shared types.
- `/scaffolds`: Scaffolding for other platforms.
