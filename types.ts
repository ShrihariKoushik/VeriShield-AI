
export enum PolicyAction {
  ALLOW = 'ALLOW',
  BLOCK = 'BLOCK',
  REDACT = 'REDACT',
  MASK = 'MASK'
}

export enum RiskLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface SecurityPolicy {
  id: string;
  name: string;
  description: string;
  dataType: string; // e.g., 'PII', 'CREDIT_CARD', 'SOURCE_CODE', 'BANK_INFO'
  action: PolicyAction;
  enabled: boolean;
  priority: number;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  user: string;
  department: string;
  app: string;
  model: string;
  originalPromptHash: string;
  redactedPromptHash: string;
  policyId: string;
  actionTaken: PolicyAction;
  riskScore: number;
  detectedEntities: string[];
}

export interface InspectionResult {
  detectedEntities: string[];
  riskScore: number;
  suggestedAction: PolicyAction;
  sanitizedPrompt: string;
  explanation: string;
}

export interface GatewayStats {
  totalRequests: number;
  blockedRequests: number;
  redactedRequests: number;
  avgLatency: number;
  riskDistribution: { name: string; value: number }[];
  modelUsage: { name: string; value: number }[];
}
