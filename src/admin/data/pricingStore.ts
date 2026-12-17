// Gap A5: pricing draft -> approval -> publication, with versions.
//
// Rules enforced here: a draft is not a price; an approver must be a different account
// from the author (separation of duties, O-10); publishing requires an approved version
// and the pricing.publish capability; a published version is immutable and supersedes
// the previous one instead of being edited in place.
//
// The store is in memory because there is no backend yet. The interface is what the
// server must implement: versioned rows, an append-only approval record, and one
// published version per rate card at a time.

import { Capability } from '../lib/permissions';

export type PricingVersionStatus = 'Draft' | 'Awaiting approval' | 'Approved' | 'Published' | 'Superseded';

export interface PricingVersion {
  id: string;
  version: number;
  status: PricingVersionStatus;
  baseDispatchFare: number;
  perKmRate: number;
  effectiveDate: string;
  justification: string;
  createdBy: string;
  createdById: string;
  createdAt: string;
  approvedBy?: string;
  approvedById?: string;
  approvedAt?: string;
  publishedBy?: string;
  publishedById?: string;
  publishedAt?: string;
  supersededByVersion?: number;
}

export interface PricingActor {
  id: string;
  name: string;
  capabilities: Capability[];
}

export type PricingErrorCode =
  | 'NOT_FOUND'
  | 'INVALID_STATE'
  | 'SEPARATION_OF_DUTIES'
  | 'NOT_AUTHORIZED'
  | 'VALIDATION_ERROR';

export type PricingResult =
  | { ok: true; version: PricingVersion }
  | { ok: false; code: PricingErrorCode; message: string };

function now(): string {
  return new Date().toISOString();
}

const INITIAL_VERSIONS: PricingVersion[] = [
  {
    id: 'RC-v3.1',
    version: 31,
    status: 'Superseded',
    baseDispatchFare: 4200,
    perKmRate: 68,
    effectiveDate: '2026-07-01',
    justification: 'Monsoon season dispatch adjustment.',
    createdBy: 'Meera Nair',
    createdById: 'ADM-0901',
    createdAt: '2026-06-24T09:10:00.000Z',
    approvedBy: 'Arjun Rao',
    approvedById: 'ADM-0902',
    approvedAt: '2026-06-26T11:00:00.000Z',
    publishedBy: 'Arjun Rao',
    publishedById: 'ADM-0902',
    publishedAt: '2026-06-27T06:30:00.000Z',
    supersededByVersion: 32,
  },
  {
    id: 'RC-v3.2',
    version: 32,
    status: 'Published',
    baseDispatchFare: 4500,
    perKmRate: 75,
    effectiveDate: '2026-10-01',
    justification: 'Annual review and revised paramedic allowance.',
    createdBy: 'Priya Menon',
    createdById: 'ADM-0903',
    createdAt: '2026-09-18T07:45:00.000Z',
    approvedBy: 'Meera Nair',
    approvedById: 'ADM-0901',
    approvedAt: '2026-09-22T10:05:00.000Z',
    publishedBy: 'Meera Nair',
    publishedById: 'ADM-0901',
    publishedAt: '2026-09-25T05:00:00.000Z',
  },
];

class PricingStoreService {
  private versions: PricingVersion[] = INITIAL_VERSIONS.map((v) => ({ ...v }));
  private listeners: (() => void)[] = [];

  subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  getVersions(): PricingVersion[] {
    return [...this.versions].sort((a, b) => b.version - a.version);
  }

  getPublished(): PricingVersion | null {
    return this.versions.find((v) => v.status === 'Published') ?? null;
  }

  getOpenDraft(): PricingVersion | null {
    return (
      this.versions.find((v) => v.status === 'Draft' || v.status === 'Awaiting approval' || v.status === 'Approved') ??
      null
    );
  }

  getVersion(id: string): PricingVersion | null {
    return this.versions.find((v) => v.id === id) ?? null;
  }

  /** Create or update the open draft. Publishing is a separate, approved step. */
  saveDraft(
    input: { baseDispatchFare: number; perKmRate: number; effectiveDate: string; justification: string },
    actor: PricingActor
  ): PricingResult {
    if (!actor.capabilities.includes('pricing.draft')) {
      return { ok: false, code: 'NOT_AUTHORIZED', message: 'This account cannot edit pricing drafts.' };
    }
    if (!input.justification.trim()) {
      return { ok: false, code: 'VALIDATION_ERROR', message: 'A justification is required for every rate change.' };
    }
    if (input.baseDispatchFare <= 0 || input.perKmRate <= 0) {
      return { ok: false, code: 'VALIDATION_ERROR', message: 'Rates must be greater than zero.' };
    }

    const existing = this.getOpenDraft();
    if (existing) {
      if (existing.status === 'Approved') {
        return {
          ok: false,
          code: 'INVALID_STATE',
          message: 'This version is approved. Start a new draft instead of editing an approved version.',
        };
      }
      existing.baseDispatchFare = input.baseDispatchFare;
      existing.perKmRate = input.perKmRate;
      existing.effectiveDate = input.effectiveDate;
      existing.justification = input.justification;
      this.notify();
      return { ok: true, version: { ...existing } };
    }

    const highest = this.versions.reduce((max, v) => Math.max(max, v.version), 0);
    const nextVersion = highest + 1;
    const created: PricingVersion = {
      id: `RC-v${Math.floor(nextVersion / 10)}.${nextVersion % 10}`,
      version: nextVersion,
      status: 'Draft',
      baseDispatchFare: input.baseDispatchFare,
      perKmRate: input.perKmRate,
      effectiveDate: input.effectiveDate,
      justification: input.justification,
      createdBy: actor.name,
      createdById: actor.id,
      createdAt: now(),
    };
    this.versions = [created, ...this.versions];
    this.notify();
    return { ok: true, version: { ...created } };
  }

  /** Move a draft into the approval queue. */
  requestApproval(id: string, actor: PricingActor): PricingResult {
    if (!actor.capabilities.includes('pricing.draft')) {
      return { ok: false, code: 'NOT_AUTHORIZED', message: 'This account cannot submit pricing drafts.' };
    }
    const version = this.getVersion(id);
    if (!version) return { ok: false, code: 'NOT_FOUND', message: 'Pricing version not found.' };
    if (version.status !== 'Draft') {
      return { ok: false, code: 'INVALID_STATE', message: `A ${version.status.toLowerCase()} version cannot be submitted for approval.` };
    }
    version.status = 'Awaiting approval';
    this.notify();
    return { ok: true, version: { ...version } };
  }

  /** Approve. The approver must not be the author, and must hold pricing.publish. */
  approve(id: string, actor: PricingActor): PricingResult {
    if (!actor.capabilities.includes('pricing.publish')) {
      return { ok: false, code: 'NOT_AUTHORIZED', message: 'This account cannot approve pricing.' };
    }
    const version = this.getVersion(id);
    if (!version) return { ok: false, code: 'NOT_FOUND', message: 'Pricing version not found.' };
    // Separation of duties is checked before state: an author must never receive an
    // approval path, whatever state the draft is in.
    if (version.createdById === actor.id) {
      return {
        ok: false,
        code: 'SEPARATION_OF_DUTIES',
        message: 'The account that authored a pricing draft cannot approve it.',
      };
    }
    if (version.status !== 'Awaiting approval') {
      return { ok: false, code: 'INVALID_STATE', message: `A ${version.status.toLowerCase()} version cannot be approved.` };
    }
    version.status = 'Approved';
    version.approvedBy = actor.name;
    version.approvedById = actor.id;
    version.approvedAt = now();
    this.notify();
    return { ok: true, version: { ...version } };
  }

  /** Publish an approved version. The previously published version is superseded. */
  publish(id: string, actor: PricingActor): PricingResult {
    if (!actor.capabilities.includes('pricing.publish')) {
      return { ok: false, code: 'NOT_AUTHORIZED', message: 'This account cannot publish pricing.' };
    }
    const version = this.getVersion(id);
    if (!version) return { ok: false, code: 'NOT_FOUND', message: 'Pricing version not found.' };
    if (version.status !== 'Approved') {
      return {
        ok: false,
        code: 'INVALID_STATE',
        message: 'Only an approved version can be published. A draft is not a price.',
      };
    }

    const currentlyPublished = this.getPublished();
    if (currentlyPublished) {
      currentlyPublished.status = 'Superseded';
      currentlyPublished.supersededByVersion = version.version;
    }

    version.status = 'Published';
    version.publishedBy = actor.name;
    version.publishedById = actor.id;
    version.publishedAt = now();
    this.notify();
    return { ok: true, version: { ...version } };
  }
}

export const pricingStore = new PricingStoreService();
