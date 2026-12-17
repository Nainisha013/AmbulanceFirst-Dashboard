import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

function createMemoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    key: (index) => Array.from(values.keys())[index] ?? null,
    removeItem: (key) => values.delete(key),
    setItem: (key, value) => values.set(key, String(value)),
  };
}

vi.stubGlobal('localStorage', createMemoryStorage());

let MockCustomerCareRepository: typeof import('./customerCareApi').MockCustomerCareRepository;

beforeAll(async () => {
  ({ MockCustomerCareRepository } = await import('./customerCareApi'));
});

beforeEach(() => {
  localStorage.clear();
});

const caseId = 'fleet-case-b-126';
const prepareOffer = (repo: InstanceType<typeof MockCustomerCareRepository>) =>
  repo.prepareFleetAlternativeOffer({
    caseId,
    alternativeTier: 'NEONATAL',
    resourceId: 'amb-107',
    clinicalSourceName: 'Dr. Kavita Rao, Neonatology',
    clinicalNotes: 'Confirmed this neonatal transfer is appropriate; low-flow oxygen and NICU nurse support are required. No ventilator is required.',
    preparedBy: 'Operations Test',
  });

describe('Operations fleet availability workflow', () => {
  it('shows five distinct demo fleet cases in the dashboard data', async () => {
    const records = await new MockCustomerCareRepository().getFleetAvailabilityCases();
    expect(records).toHaveLength(5);
    expect(new Set(records.map((record) => record.booking.patient.name)).size).toBe(5);
    expect(records.filter((record) => record.booking.patient.name.startsWith('Demo Patient'))).toHaveLength(4);
    expect(records.every((record) => record.originalQuote.status === 'ACCEPTED')).toBe(true);
  });

  it('merges newly seeded vehicles into an existing saved fleet inventory', async () => {
    const previousInventory = await new MockCustomerCareRepository().getFleetResources();
    localStorage.setItem('af_ops_fleet_v6', JSON.stringify(
      previousInventory.filter((resource) => resource.id !== 'amb-107')
    ));

    const refreshedRepository = new MockCustomerCareRepository();
    const alternatives = await refreshedRepository.getAvailableFleetAlternatives(caseId, 'NEONATAL');
    expect(alternatives.map((resource) => resource.id)).toContain('amb-107');
  });

  it('calculates and records a reduced quote, retries contact, records consent, and persists the approved allocation path', async () => {
    const repository = new MockCustomerCareRepository();
    const before = await repository.getFleetAvailabilityCases();
    expect(before).toHaveLength(5);
    expect(before.find((record) => record.case.id === caseId)?.originalQuote.status).toBe('ACCEPTED');

    const resources = await repository.getAvailableFleetAlternatives(caseId, 'NEONATAL');
    expect(resources.map((resource) => resource.id)).toEqual(['amb-107']);
    expect(resources.some((resource) => resource.id === 'amb-105')).toBe(false);

    const calculated = await repository.previewFleetAlternativeQuote({
      caseId,
      alternativeTier: 'NEONATAL',
    });
    expect(calculated.total).toBe(9240);
    expect(calculated.total).toBeLessThan(before[0].case.originalTotal);

    const prepared = await prepareOffer(repository);
    expect(prepared.case.status).toBe('ALTERNATIVE_OFFER_PREPARED');
    expect(prepared.case.savingsAmount).toBe(1575);
    const quoteId = prepared.case.alternativeQuoteId;
    expect(quoteId).toBeTruthy();

    const retried = await prepareOffer(repository);
    expect(retried.case.alternativeQuoteId).toBe(quoteId);
    expect((await repository.getQuotes('b-126'))).toHaveLength(2);

    const firstCall = await repository.recordFleetAlternativeCall({
      caseId,
      outcome: 'NO_ANSWER',
      notes: 'Called the customer; there was no answer.',
      staffName: 'Operations Test',
    });
    expect(firstCall.case.status).toBe('AWAITING_CUSTOMER_CONTACT');
    expect(firstCall.case.calls).toHaveLength(1);

    const assignedVehicle = (await repository.getAvailableFleetAlternatives(caseId, 'NEONATAL'))[0];
    await expect(repository.allocateAmbulance({
      bookingId: 'b-126',
      resourceId: assignedVehicle.id,
      operatorName: 'Operations Test',
    })).rejects.toThrow('before explicit customer acceptance');

    const callback = await repository.recordFleetAlternativeCall({
      caseId,
      outcome: 'CALLBACK_REQUESTED',
      notes: 'Customer requested a call after speaking with the treating team.',
      staffName: 'Operations Test',
    });
    expect(callback.case.status).toBe('CALLBACK_REQUESTED');
    expect(callback.case.calls).toHaveLength(2);

    const moreTime = await repository.recordFleetAlternativeCall({
      caseId,
      outcome: 'CUSTOMER_NEEDS_MORE_TIME',
      notes: 'Customer needs time to discuss the offer.',
      staffName: 'Operations Test',
    });
    expect(moreTime.case.status).toBe('AWAITING_CUSTOMER_DECISION');

    await expect(repository.recordFleetAlternativeCall({
      caseId,
      outcome: 'CUSTOMER_ACCEPTED_ALTERNATIVE',
      notes: 'Customer decision was not verified.',
      customerName: 'Ananya Rao',
      staffName: 'Operations Test',
    })).rejects.toThrow('verified directly with the customer');

    const accepted = await repository.recordFleetAlternativeCall({
      caseId,
      outcome: 'CUSTOMER_ACCEPTED_ALTERNATIVE',
      notes: 'Customer explicitly accepted the NICU ambulance and reduced quotation.',
      verifiedWithCustomer: true,
      customerName: 'Ananya Rao',
      staffName: 'Operations Test',
    });
    expect(accepted.case.status).toBe('ALTERNATIVE_ACCEPTED');
    expect(accepted.case.consent?.customerName).toBe('Ananya Rao');
    expect(accepted.alternativeQuote?.status).toBe('ACCEPTED');
    expect(accepted.originalQuote.status).toBe('ACCEPTED');
    expect(accepted.booking.quoteSummary?.total).toBe(9240);

    const refreshedRepository = new MockCustomerCareRepository();
    const refreshed = (await refreshedRepository.getFleetAvailabilityCases()).find((record) => record.case.id === caseId);
    expect(refreshed).toBeDefined();
    if (!refreshed) throw new Error('Expected the seeded fleet case to persist');
    expect(refreshed.case.status).toBe('ALTERNATIVE_ACCEPTED');
    expect(refreshed.case.calls).toHaveLength(4);
    expect(refreshed.alternativeQuote?.id).toBe(quoteId);
    expect(refreshed.originalQuote.status).toBe('ACCEPTED');

    await refreshedRepository.markFleetAlternativeReadyForAllocation(caseId, 'Operations Test');
    await expect(refreshedRepository.allocateAmbulance({
      bookingId: 'b-126',
      resourceId: 'amb-103',
      operatorName: 'Operations Test',
    })).rejects.toThrow('matching the customer-approved alternative');

    const approvedVehicle = (await refreshedRepository.getFleetResources()).find((resource) => resource.id === 'amb-107');
    expect(approvedVehicle).toBeDefined();
    if (!approvedVehicle) throw new Error('Expected the approved NICU vehicle');
    localStorage.setItem('af_ops_fleet_v6', JSON.stringify([
      ...await refreshedRepository.getFleetResources(),
      { ...approvedVehicle, id: 'amb-108', vehicleNumber: 'KA-05-NN-2027', currentStatus: 'AVAILABLE' },
    ]));
    const allocationRepository = new MockCustomerCareRepository();
    await expect(allocationRepository.allocateAmbulance({
      bookingId: 'b-126',
      resourceId: 'amb-108',
      operatorName: 'Operations Test',
    })).rejects.toThrow('matching the customer-approved alternative');

    const activeTripCountBefore = (await allocationRepository.getDashboard()).activeTripsCount;
    const allocation = await allocationRepository.allocateAmbulance({
      bookingId: 'b-126',
      resourceId: 'amb-107',
      operatorName: 'Operations Test',
    });
    expect(allocation.allocation.tier).toBe('NEONATAL');
    const activeTrip = (await allocationRepository.getActiveTrips()).find((trip) => trip.bookingId === 'b-126');
    expect(activeTrip).toMatchObject({
      reference: 'AF-2026-000126',
      vehicleNumber: 'KA-05-NN-2026',
      vehicleType: 'NEONATAL Ambulance',
      driverName: 'Naveen Kumar',
      tripStatus: 'DISPATCHED',
    });
    expect((await allocationRepository.getDashboard()).activeTripsCount).toBe(activeTripCountBefore + 1);
  }, 20000);

  it('does not cancel on rejection until explicitly confirmed and preserves the original quote after refresh', async () => {
    const repository = new MockCustomerCareRepository();
    const prepared = await prepareOffer(repository);
    const rejected = await repository.recordFleetAlternativeCall({
      caseId,
      outcome: 'CUSTOMER_REJECTED_ALTERNATIVE',
      notes: 'Customer declined the neonatal alternative.',
      verifiedWithCustomer: true,
      customerName: 'Ananya Rao',
      rejectionReason: 'Customer prefers to arrange a different provider.',
      staffName: 'Operations Test',
    });
    expect(rejected.case.status).toBe('CUSTOMER_REJECTED_ALTERNATIVE');
    expect(rejected.booking.status).toBe('CUSTOMER_ACCEPTED');
    expect(rejected.originalQuote.status).toBe('ACCEPTED');
    expect(rejected.alternativeQuote?.status).toBe('REJECTED');

    await expect(repository.cancelFleetAlternativeCase(caseId, 'Operations Test')).rejects.toThrow('cancellation review');
    await repository.markFleetAlternativeCancellationPending(caseId, 'Operations Test');
    const cancelled = await repository.cancelFleetAlternativeCase(caseId, 'Operations Test');
    expect(cancelled.case.status).toBe('CANCELLED_DUE_TO_FLEET_UNAVAILABILITY');
    expect(cancelled.booking.status).toBe('CANCELLED');
    expect(cancelled.booking.cancellationReason).toBe(
      'Cancelled due to requested ambulance fleet unavailability; customer declined the proposed alternative.'
    );
    expect(cancelled.case.alternativeQuoteId).toBe(prepared.case.alternativeQuoteId);

    const refreshed = new MockCustomerCareRepository();
    const persisted = (await refreshed.getFleetAvailabilityCases()).find((record) => record.case.id === caseId);
    expect(persisted).toBeDefined();
    if (!persisted) throw new Error('Expected the seeded fleet case to persist');
    expect(persisted.case.status).toBe('CANCELLED_DUE_TO_FLEET_UNAVAILABILITY');
    expect(persisted.originalQuote.status).toBe('ACCEPTED');
    expect(persisted.case.consent?.decision).toBe('REJECTED');
    expect(persisted.case.calls).toHaveLength(1);
  });

  it('blocks unsuitable or unavailable offers, non-reduced prices, and duplicate cases', async () => {
    const repository = new MockCustomerCareRepository();
    await expect(repository.previewFleetAlternativeQuote({
      caseId,
      alternativeTier: 'NEONATAL',
      discountPercent: Number.NaN,
    })).rejects.toThrow('Discount must be between 0 and 100 percent');

    const compatibleVehicles = await repository.getAvailableFleetAlternatives(caseId, 'BLS');
    expect(compatibleVehicles.every((vehicle) => vehicle.currentStatus === 'AVAILABLE')).toBe(true);
    await expect(repository.prepareFleetAlternativeOffer({
      caseId,
      alternativeTier: 'NEONATAL',
      resourceId: 'amb-107',
      clinicalSourceName: '',
      clinicalNotes: '',
      preparedBy: 'Operations Test',
    })).rejects.toThrow('clinical suitability');

    await expect(repository.reportFleetUnavailability({
      bookingId: 'b-126',
      reason: 'NO_AVAILABLE_ICU_FLEET',
      internalNotes: 'Duplicate report.',
      reportedBy: 'Operations Test',
    })).rejects.toThrow('already exists');

    await expect(repository.recordFleetAlternativeCall({
      caseId,
      outcome: 'CUSTOMER_ACCEPTED_ALTERNATIVE',
      notes: 'The offer has not been prepared.',
      customerName: 'Ananya Rao',
      staffName: 'Operations Test',
    })).rejects.toThrow('Prepare an alternative offer');

    const discounted = await repository.previewFleetAlternativeQuote({
      caseId,
      alternativeTier: 'NEONATAL',
      discountPercent: 40,
    });
    expect(discounted.total).toBeLessThan(10815);
    const authorizedOffer = await repository.prepareFleetAlternativeOffer({
      caseId,
      alternativeTier: 'NEONATAL',
      resourceId: 'amb-107',
      clinicalSourceName: 'Dr. Kavita Rao, Neonatology',
      clinicalNotes: "Alternative approved for the patient's recorded needs.",
      discountPercent: 40,
      discountAuthorizedBy: 'Operations Supervisor',
      preparedBy: 'Operations Test',
    });
    expect(authorizedOffer.case.discountReason).toContain('fleet-unavailability compensation');

    const record = (await repository.getFleetAvailabilityCases()).find((item) => item.case.id === caseId);
    expect(record).toBeDefined();
    if (!record) throw new Error('Expected the seeded fleet case');
    expect(await repository.getAvailableFleetAlternatives(record.case.id, 'ICU')).toHaveLength(0);
  });
});
