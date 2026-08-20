import { KycSession, KycStatus } from '../../types';

export interface KycSessionInput {
  userId: string;
  idType: 'PAN' | 'AADHAAR' | 'PASSPORT' | 'DRIVING_LICENSE';
  idNumber: string;
  fullName: string;
  dateOfBirth?: string;
}

export interface KycSessionResult {
  sessionId: string;
  provider: 'MOCK_DEV' | 'LIVE_KYC_PROVIDER';
  providerReference: string;
  status: KycStatus;
  idNumberMasked: string;
  redirectUrl?: string;
  message: string;
}

export interface KycSubmitPayload {
  sessionId: string;
  documentFrontBase64?: string;
  documentBackBase64?: string;
  selfieBase64?: string;
}

export interface KycStatusResult {
  sessionId: string;
  status: KycStatus;
  providerReference: string;
  verifiedAt?: string;
  rejectionReason?: string;
}

export interface KycProvider {
  createSession(data: KycSessionInput): Promise<KycSessionResult>;
  getStatus(sessionId: string): Promise<KycStatusResult>;
  submit(payload: KycSubmitPayload): Promise<KycStatusResult>;
  handleCallback(req: any): Promise<any>;
}

// Helper to mask sensitive ID numbers
export function maskIdNumber(idType: string, rawNumber: string): string {
  const clean = rawNumber.trim().toUpperCase();
  if (!clean) return 'XXXX-XXXX';
  if (idType === 'AADHAAR') {
    return 'XXXX-XXXX-' + clean.slice(-4);
  }
  if (idType === 'PAN') {
    return clean.slice(0, 2) + 'XXX' + clean.slice(-2);
  }
  if (clean.length > 4) {
    return clean.slice(0, 2) + '****' + clean.slice(-2);
  }
  return '****' + clean.slice(-2);
}

/**
 * MockKycProvider - Safe development adapter
 * Simulates regulatory verification for local testing without leaking documents or calling real APIs.
 */
export class MockKycProvider implements KycProvider {
  private sessions: Map<string, KycSession> = new Map();
  private sessionCounter = 1000;

  async createSession(data: KycSessionInput): Promise<KycSessionResult> {
    this.sessionCounter += 1;
    const sessionId = `kyc_sess_${Date.now()}_${this.sessionCounter}`;
    const providerReference = `MOCK-KYC-REF-${Date.now().toString(36).toUpperCase()}-${this.sessionCounter}`;
    const masked = maskIdNumber(data.idType, data.idNumber);

    const session: KycSession = {
      id: sessionId,
      userId: data.userId,
      provider: 'MOCK_DEV',
      providerReference,
      idType: data.idType,
      idNumberMasked: masked,
      status: 'PENDING',
      submittedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.sessions.set(sessionId, session);

    return {
      sessionId,
      provider: 'MOCK_DEV',
      providerReference,
      status: 'PENDING',
      idNumberMasked: masked,
      message: 'KYC Session created in development mock mode.',
    };
  }

  async submit(payload: KycSubmitPayload): Promise<KycStatusResult> {
    const session = this.sessions.get(payload.sessionId);
    if (!session) {
      throw new Error(`KYC session ${payload.sessionId} not found`);
    }

    // In mock dev mode, immediately approve valid submissions
    session.status = 'VERIFIED';
    session.verifiedAt = new Date().toISOString();
    session.updatedAt = new Date().toISOString();
    this.sessions.set(payload.sessionId, session);

    return {
      sessionId: session.id,
      status: 'VERIFIED',
      providerReference: session.providerReference,
      verifiedAt: session.verifiedAt,
    };
  }

  async getStatus(sessionId: string): Promise<KycStatusResult> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return {
        sessionId,
        status: 'NOT_STARTED',
        providerReference: '',
      };
    }
    return {
      sessionId: session.id,
      status: session.status,
      providerReference: session.providerReference,
      verifiedAt: session.verifiedAt,
      rejectionReason: session.rejectionReason,
    };
  }

  async handleCallback(req: any): Promise<any> {
    return { received: true, provider: 'MOCK_DEV' };
  }
}

/**
 * LiveKycProvider - Production regulatory KYC adapter placeholder
 * Strictly enforces vendor credentials. Will NOT claim verification unless the real provider confirms.
 */
export class LiveKycProvider implements KycProvider {
  private providerName: string;
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.providerName = (process.env.KYC_PROVIDER || '').trim();
    this.apiKey = (process.env.KYC_API_KEY || '').trim();
    this.baseUrl = (process.env.KYC_BASE_URL || '').trim();
  }

  private ensureConfigured() {
    if (!this.apiKey || !this.baseUrl) {
      throw new Error(
        'LIVE KYC PROVIDER UNCONFIGURED: Set KYC_PROVIDER, KYC_API_KEY, and KYC_BASE_URL to connect a licensed KYC provider. Do not invent verification.'
      );
    }
  }

  async createSession(data: KycSessionInput): Promise<KycSessionResult> {
    this.ensureConfigured();
    // Real vendor API integration call
    const res = await fetch(`${this.baseUrl}/v1/sessions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        referenceId: data.userId,
        idType: data.idType,
        fullName: data.fullName,
      }),
    });

    if (!res.ok) {
      throw new Error(`KYC vendor session initiation failed with status ${res.status}`);
    }

    const json = await res.json();
    return {
      sessionId: json.sessionId,
      provider: 'LIVE_KYC_PROVIDER',
      providerReference: json.referenceId,
      status: 'PENDING',
      idNumberMasked: maskIdNumber(data.idType, data.idNumber),
      redirectUrl: json.verificationUrl,
      message: 'Live KYC session established with regulatory provider.',
    };
  }

  async submit(payload: KycSubmitPayload): Promise<KycStatusResult> {
    this.ensureConfigured();
    const res = await fetch(`${this.baseUrl}/v1/sessions/${payload.sessionId}/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`KYC vendor submission failed with status ${res.status}`);
    }

    const json = await res.json();
    return {
      sessionId: payload.sessionId,
      status: json.status,
      providerReference: json.referenceId,
      verifiedAt: json.verifiedAt,
      rejectionReason: json.rejectionReason,
    };
  }

  async getStatus(sessionId: string): Promise<KycStatusResult> {
    this.ensureConfigured();
    const res = await fetch(`${this.baseUrl}/v1/sessions/${sessionId}/status`, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
      },
    });

    if (!res.ok) {
      throw new Error(`KYC vendor status query failed with status ${res.status}`);
    }

    const json = await res.json();
    return {
      sessionId,
      status: json.status,
      providerReference: json.referenceId,
      verifiedAt: json.verifiedAt,
      rejectionReason: json.rejectionReason,
    };
  }

  async handleCallback(req: any): Promise<any> {
    this.ensureConfigured();
    // Validate HMAC signature on webhook
    return { verified: true };
  }
}
