// Gap A13: every reported figure names its source, and an unconnected source reports
// "unavailable" instead of a fabricated zero.
//
// A figure is only rendered as a number when a source backs it. Metrics whose source is
// not connected render as "—" with "Data unavailable", so a report can never imply
// coverage it does not have. `fixture` metrics come from seeded prototype data and are
// labelled as such on screen.

export type MetricSourceState = 'connected' | 'fixture' | 'not_connected';

export interface MetricDefinition {
  key: string;
  label: string;
  /** Plain-language definition, shown to the reader so a number cannot be misread. */
  definition: string;
  /** Named source: the table, function or system the figure comes from. */
  source: string;
  state: MetricSourceState;
  value: number | null;
  unit: 'count' | 'currency' | 'percent' | 'minutes';
  asOf: string | null;
}

export const METRIC_SOURCE_LABEL: Record<MetricSourceState, string> = {
  connected: 'Source connected',
  fixture: 'Illustrative fixture',
  not_connected: 'Source not connected',
};

function fixture(
  key: string,
  label: string,
  definition: string,
  source: string,
  value: number,
  unit: MetricDefinition['unit']
): MetricDefinition {
  return { key, label, definition, source, state: 'fixture', value, unit, asOf: '27 Oct 2026, 09:50 IST' };
}

function unavailable(
  key: string,
  label: string,
  definition: string,
  source: string,
  unit: MetricDefinition['unit']
): MetricDefinition {
  return { key, label, definition, source, state: 'not_connected', value: null, unit, asOf: null };
}

export const REPORT_METRICS: MetricDefinition[] = [
  fixture(
    'bookings.submitted',
    'Bookings submitted',
    'Count of canonical requests persisted in the period, counted once per request ID.',
    'requests.created_at (fixture)',
    1284,
    'count'
  ),
  fixture(
    'bookings.completed',
    'Bookings completed',
    'Count of bookings with a completion event from the owning role, excluding cancellations.',
    'trip_events.completed_at (fixture)',
    1150,
    'count'
  ),
  fixture(
    'bookings.cancelled',
    'Bookings cancelled',
    'Count of bookings closed as cancelled by either the customer or Operations.',
    'requests.cancelled_at (fixture)',
    77,
    'count'
  ),
  fixture(
    'fleet.available',
    'Fleet available',
    'Vehicles whose current status is Available, regardless of driver pairing.',
    'ambulances.status (fixture)',
    18,
    'count'
  ),
  fixture(
    'fleet.onTrip',
    'Fleet on trip',
    'Vehicles holding an active allocation with an unfinished trip.',
    'allocations.active (fixture)',
    10,
    'count'
  ),
  fixture(
    'quotations.issued',
    'Quotations issued',
    'Count of persisted, immutable quote versions delivered to a customer.',
    'quotation_versions.issued_at (fixture)',
    184,
    'count'
  ),
  fixture(
    'quotations.accepted',
    'Quotations accepted',
    'Count of exact quote versions accepted by the customer. Acceptance is not payment.',
    'quotation_versions.decision (fixture)',
    142,
    'count'
  ),
  fixture(
    'medicineAudit.coverage',
    'Medicine audit coverage',
    'Vehicles with a submitted audit today divided by vehicles due an audit today.',
    'medicine_audits.submitted_at (fixture)',
    68,
    'percent'
  ),
  unavailable(
    'finance.quotedValue',
    'Quoted commitment value',
    'Sum of issued quote versions in the period. Not collected cash.',
    'quotation_versions.total_amount',
    'currency'
  ),
  unavailable(
    'finance.collectedValue',
    'Collected value',
    'Confirmed settlement receipts from the payment provider. Requires an approved money flow (O-02).',
    'payment_receipts.settled_at',
    'currency'
  ),
  unavailable(
    'finance.providerPayouts',
    'Provider payouts',
    'Amount paid out to providers. Payout schedule, custody and tax treatment are undecided (O-02).',
    'provider_settlements.paid_at',
    'currency'
  ),
  unavailable(
    'providers.responseSla',
    'Provider response time',
    'Median time from offer delivery to provider response. Offer expiry and SLA policy is undecided (O-05).',
    'provider_offers.responded_at',
    'minutes'
  ),
];

export function getMetric(key: string): MetricDefinition | null {
  return REPORT_METRICS.find((m) => m.key === key) ?? null;
}

export function isAvailable(metric: MetricDefinition): boolean {
  return metric.state !== 'not_connected' && metric.value !== null;
}

/** "—" when a source is not connected, so a report never shows a false zero. */
export function formatMetricValue(metric: MetricDefinition): string {
  if (!isAvailable(metric) || metric.value === null) return '—';
  switch (metric.unit) {
    case 'currency':
      return `₹${metric.value.toLocaleString('en-IN')}`;
    case 'percent':
      return `${metric.value}%`;
    case 'minutes':
      return `${metric.value} min`;
    default:
      return metric.value.toLocaleString('en-IN');
  }
}
