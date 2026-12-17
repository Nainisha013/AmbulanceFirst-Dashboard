import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Search,
  Check,
  X,
  Info,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  AlertTriangle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { usePrototype } from '../../lib/prototypeContext';
import {
  getChecklistItemsForLevel,
  CatalogItem,
  AmbulanceLevel,
  LEVEL_CODE_LEGEND,
} from '../../data/drugCatalog';
import { DRUG_SOURCES } from '../../data/drugSources';

export const CrewChecklistPage: React.FC = () => {
  const { auditId } = useParams<{ auditId: string }>();
  const { config, showToast } = usePrototype();
  const navigate = useNavigate();

  // Determine active level from scenario
  let level: AmbulanceLevel = 'ALS';
  let vehicleId = 'AMB-007';

  if (config.crewScenario === 'nicu') {
    level = 'NICU';
    vehicleId = 'AMB-029';
  } else if (config.crewScenario === 'oxygen_only') {
    level = 'Oxygen-only';
    vehicleId = 'AMB-030';
  }

  const items = getChecklistItemsForLevel(level);

  // Results state: candidateId -> 'present' | 'absent' | 'unchecked'
  const [results, setResults] = useState<Record<string, 'present' | 'absent' | 'unchecked'>>(() => {
    // If draft scenario, prefill 14 items
    const initial: Record<string, 'present' | 'absent' | 'unchecked'> = {};
    items.forEach((item, idx) => {
      if (config.crewScenario === 'draft' && idx < 14) {
        initial[item.id] = idx === 3 ? 'absent' : 'present';
      } else {
        initial[item.id] = 'unchecked';
      }
    });
    return initial;
  });

  const [notes, setNotes] = useState<Record<string, string>>({});
  const [activeNoteItemId, setActiveNoteItemId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'unchecked' | 'present' | 'absent'>('all');
  const [bottomSheetItem, setBottomSheetItem] = useState<CatalogItem | null>(null);
  const [lastSavedTime, setLastSavedTime] = useState('10:42');

  // Track progress
  const checkedCount = Object.values(results).filter((r) => r !== 'unchecked').length;
  const totalCount = items.length;
  const progressPercent = Math.round((checkedCount / totalCount) * 100);

  // Group items
  const baselineItems = items.filter((i) => i.levelCodes[level] === 'P');
  const conditionalItems = items.filter((i) => i.levelCodes[level] === 'T');
  const neonatalItems = items.filter((i) => i.levelCodes[level] === 'N');

  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({
    baseline: false,
    conditional: false,
    neonatal: false,
  });

  const handleMark = (id: string, res: 'present' | 'absent') => {
    setResults((prev) => ({ ...prev, [id]: res }));
    setLastSavedTime(
      new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
    );
  };

  const handleNextUnchecked = () => {
    const nextItem = items.find((i) => results[i.id] === 'unchecked');
    if (nextItem) {
      const el = document.getElementById(`item-${nextItem.id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } else {
      showToast({
        type: 'info',
        title: 'All items marked',
        message: 'You have verified all items. Ready to review.',
      });
    }
  };

  const handleReview = () => {
    // Navigate to review screen, passing results in state/localStorage
    navigate(`/crew/audit/${auditId || 'new'}/review`, {
      state: { results, notes, level, vehicleId },
    });
  };

  const quickReasonChips = ['Out of stock', 'Used on last trip', 'Expired', 'Not on vehicle'];

  return (
    <div className="space-y-4">
      {/* Sticky Header with Progress */}
      <div className="sticky top-[56px] -mt-4 -mx-4 px-4 py-3 bg-white/95 backdrop-blur-sm border-b border-[#ECEEF3] z-20 space-y-2.5 shadow-xs">
        <div className="flex items-center justify-between text-[12px]">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-[#111827]">{vehicleId}</span>
            <span className="px-1.5 py-0.5 rounded bg-[#E9EFFC] text-[#1D4ED8] font-semibold text-[11px]">
              {level}
            </span>
            <span className="text-[#6B7280]">· {checkedCount}/{totalCount} checked</span>
          </div>
          <span className="text-[11px] text-[#15803D] font-medium">
            Saved on this device · {lastSavedTime}
          </span>
        </div>

        {/* Progress Bar with aria-live announcement */}
        <div className="w-full bg-[#E5E7EB] h-2 rounded-full overflow-hidden" role="progressbar" aria-valuenow={checkedCount} aria-valuemin={0} aria-valuemax={totalCount}>
          <div
            className="bg-[#2ED88A] h-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="sr-only" aria-live="polite">
          {checkedCount} of {totalCount} items checked ({progressPercent} percent)
        </div>

        {/* Search & Filter Bar */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search items..."
              className="w-full pl-8 pr-3 py-1.5 rounded-[8px] border border-[#D9DDE5] text-[12px] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
            />
          </div>

          <div className="flex items-center gap-1 text-[11px]">
            {(['all', 'unchecked', 'present', 'absent'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setFilterMode(mode)}
                className={`px-2 py-1 rounded-[6px] capitalize font-medium transition-colors ${
                  filterMode === mode
                    ? 'bg-[#111318] text-white'
                    : 'bg-[#F3F4F6] text-[#4B5563] hover:bg-[#E5E7EB]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Checklist Sections */}
      <div className="space-y-4 pt-1">
        {[
          { key: 'baseline', title: 'Baseline Items', items: baselineItems, code: 'P' },
          { key: 'conditional', title: 'If Required for this Transfer', items: conditionalItems, code: 'T' },
          { key: 'neonatal', title: 'Neonatal-Specific Items', items: neonatalItems, code: 'N' },
        ]
          .filter((sec) => sec.items.length > 0)
          .map((sec) => {
            const secItems = sec.items.filter((item) => {
              if (searchQuery && !item.name.toLowerCase().includes(searchQuery.toLowerCase())) {
                return false;
              }
              const res = results[item.id] || 'unchecked';
              if (filterMode === 'unchecked' && res !== 'unchecked') return false;
              if (filterMode === 'present' && res !== 'present') return false;
              if (filterMode === 'absent' && res !== 'absent') return false;
              return true;
            });

            const secCheckedCount = sec.items.filter(
              (i) => results[i.id] && results[i.id] !== 'unchecked'
            ).length;

            return (
              <div key={sec.key} className="space-y-2">
                {/* Section Header */}
                <button
                  type="button"
                  onClick={() =>
                    setCollapsedSections((prev) => ({ ...prev, [sec.key]: !prev[sec.key] }))
                  }
                  className="w-full flex items-center justify-between p-2.5 rounded-[8px] bg-[#F8FAFC] border border-[#ECEEF3] text-left"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[13px] text-[#111827]">{sec.title}</span>
                    <span className="text-[11px] text-[#6B7280]">
                      ({secCheckedCount} / {sec.items.length})
                    </span>
                  </div>
                  {collapsedSections[sec.key] ? (
                    <ChevronDown className="w-4 h-4 text-[#6B7280]" />
                  ) : (
                    <ChevronUp className="w-4 h-4 text-[#6B7280]" />
                  )}
                </button>

                {/* Section Item Cards */}
                {!collapsedSections[sec.key] && (
                  <div className="space-y-2.5">
                    {secItems.map((item) => {
                      const res = results[item.id] || 'unchecked';
                      const itemNote = notes[item.id] || '';
                      const isBaseline = sec.code === 'P';

                      return (
                        <div
                          key={item.id}
                          id={`item-${item.id}`}
                          className={`p-3.5 rounded-[12px] border transition-all ${
                            res === 'present'
                              ? 'border-[#DDF3E4] bg-[#F9FEFA]'
                              : res === 'absent'
                              ? isBaseline
                                ? 'border-[#FDE3E3] bg-[#FEF9F9]'
                                : 'border-[#FFF1DC] bg-[#FFFDF9]'
                              : 'border-[#ECEEF3] bg-white'
                          }`}
                        >
                          {/* Item Top: Name, ID, Tags, Info Button */}
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div>
                              <div className="flex items-baseline gap-1.5 flex-wrap">
                                <h3 className="font-medium text-[15px] text-[#111827] leading-snug">
                                  {item.name}
                                </h3>
                                <span className="text-[11px] font-mono text-[#9CA3AF]">
                                  {item.id}
                                </span>
                              </div>

                              {/* Tags */}
                              {item.tags.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {item.tags.map((tag) => (
                                    <span
                                      key={tag}
                                      className="px-1.5 py-0.5 rounded-[4px] border border-[#D9DDE5] bg-white text-[#4B5563] text-[10px] font-medium"
                                      title="Tag derived from clinical review note"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Info icon -> Bottom Sheet */}
                            <button
                              onClick={() => setBottomSheetItem(item)}
                              className="p-1.5 rounded-full text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6] shrink-0"
                              title="Clinical notes & reference details"
                              aria-label={`View clinical details for ${item.name}`}
                            >
                              <Info className="w-4 h-4 stroke-[1.5]" />
                            </button>
                          </div>

                          {/* Large 44px Segmented Buttons (Present / Absent) */}
                          <div className="grid grid-cols-2 gap-2 mt-2">
                            <button
                              type="button"
                              onClick={() => handleMark(item.id, 'present')}
                              className={`min-h-[44px] rounded-[8px] font-medium text-[13px] flex items-center justify-center gap-1.5 transition-colors border select-none ${
                                res === 'present'
                                  ? 'bg-[#15803D] text-white border-[#15803D] shadow-xs'
                                  : 'bg-white text-[#374151] border-[#D9DDE5] hover:bg-[#F9FAFB]'
                              }`}
                            >
                              <Check className="w-4 h-4 stroke-[2.5]" />
                              <span>Present</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                handleMark(item.id, 'absent');
                                if (!notes[item.id]) {
                                  setActiveNoteItemId(item.id);
                                }
                              }}
                              className={`min-h-[44px] rounded-[8px] font-medium text-[13px] flex items-center justify-center gap-1.5 transition-colors border select-none ${
                                res === 'absent'
                                  ? isBaseline
                                    ? 'bg-[#E5393B] text-white border-[#E5393B] shadow-xs'
                                    : 'bg-[#B45309] text-white border-[#B45309] shadow-xs'
                                  : 'bg-white text-[#374151] border-[#D9DDE5] hover:bg-[#F9FAFB]'
                              }`}
                            >
                              <X className="w-4 h-4 stroke-[2.5]" />
                              <span>{isBaseline ? 'Absent' : 'Absent (conditional)'}</span>
                            </button>
                          </div>

                          {/* Note / Reason Expandable */}
                          {(activeNoteItemId === item.id || itemNote || res === 'absent') && (
                            <div className="mt-2.5 pt-2 border-t border-[#ECEEF3] text-[12px] space-y-2">
                              {/* Quick reason chips */}
                              <div className="flex flex-wrap gap-1">
                                {quickReasonChips.map((chip) => (
                                  <button
                                    type="button"
                                    key={chip}
                                    onClick={() =>
                                      setNotes((prev) => ({
                                        ...prev,
                                        [item.id]: prev[item.id] ? `${prev[item.id]}; ${chip}` : chip,
                                      }))
                                    }
                                    className="px-2 py-0.5 rounded-[4px] bg-[#F1F5FD] hover:bg-[#E5EEFF] text-[#1D4ED8] text-[11px]"
                                  >
                                    + {chip}
                                  </button>
                                ))}
                              </div>

                              <input
                                type="text"
                                maxLength={200}
                                value={itemNote}
                                onChange={(e) =>
                                  setNotes((prev) => ({ ...prev, [item.id]: e.target.value }))
                                }
                                placeholder="Add optional reason or observation..."
                                className="w-full px-2.5 py-1.5 text-[12px] rounded-[6px] border border-[#D9DDE5] bg-white text-[#111827] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
      </div>

      {/* Sticky Bottom Actions Bar */}
      <div className="sticky bottom-0 -mx-4 -mb-24 px-4 py-3 bg-white border-t border-[#ECEEF3] z-20 flex items-center justify-between gap-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
        <button
          type="button"
          onClick={handleNextUnchecked}
          className="px-3.5 py-2.5 rounded-[8px] bg-white border border-[#D9DDE5] text-[#374151] hover:bg-[#F9FAFB] text-[13px] font-medium min-h-[44px]"
        >
          Next Unchecked
        </button>

        <button
          type="button"
          onClick={handleReview}
          className="flex-1 py-2.5 px-4 rounded-[8px] bg-[#111318] hover:bg-[#23242B] text-white text-[13px] font-medium flex items-center justify-center gap-1.5 min-h-[44px]"
        >
          <span>Review &amp; Submit</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Clinical Info Bottom Sheet Modal */}
      {bottomSheetItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-[2px]"
          onClick={() => setBottomSheetItem(null)}
        >
          <div
            className="w-full max-w-[480px] bg-white rounded-t-[16px] p-5 shadow-2xl max-h-[80vh] overflow-y-auto space-y-4 text-[13px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#ECEEF3]">
              <div>
                <h3 className="font-semibold text-[16px] text-[#111827]">
                  {bottomSheetItem.name}
                </h3>
                <span className="font-mono text-[11px] text-[#6B7280]">
                  Candidate ID: {bottomSheetItem.id}
                </span>
              </div>
              <button
                onClick={() => setBottomSheetItem(null)}
                className="p-1 rounded-full text-[#9CA3AF] hover:text-[#111827]"
              >
                <X className="w-5 h-5 stroke-[1.5]" />
              </button>
            </div>

            {/* Verbatim Clinical Review Note */}
            <div>
              <span className="text-[11px] font-semibold text-[#8B8E96] uppercase tracking-wider block mb-1">
                Clinical Review Note (Verbatim)
              </span>
              <p className="p-3 bg-[#F8FAFC] rounded-[8px] border border-[#ECEEF3] text-[#111827] leading-relaxed">
                {bottomSheetItem.clinicalReviewNote}
              </p>
            </div>

            {/* Raw Source / Status */}
            <div>
              <span className="text-[11px] font-semibold text-[#8B8E96] uppercase tracking-wider block mb-1">
                Source &amp; Approval Status
              </span>
              <div className="p-2.5 bg-[#F9FAFB] rounded-[8px] font-mono text-[12px] text-[#374151] border border-[#ECEEF3]">
                {bottomSheetItem.sourceStatusRaw}
              </div>
            </div>

            {/* Source Details */}
            {bottomSheetItem.sourceIds.length > 0 && (
              <div>
                <span className="text-[11px] font-semibold text-[#8B8E96] uppercase tracking-wider block mb-1">
                  Referenced Sources
                </span>
                <div className="space-y-2">
                  {bottomSheetItem.sourceIds.map((sid) => {
                    const src = DRUG_SOURCES.find((s) => s.id === sid);
                    if (!src) return null;
                    return (
                      <div key={sid} className="p-2.5 bg-[#F8FAFC] rounded-[6px] border border-[#ECEEF3] text-[12px]">
                        <div className="font-semibold text-[#111827]">
                          [{src.id}] {src.name}
                        </div>
                        <div className="text-[11px] text-[#6B7280] mt-0.5 leading-snug">
                          {src.limitation}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              onClick={() => setBottomSheetItem(null)}
              className="w-full py-2.5 bg-[#111318] text-white rounded-[8px] text-[13px] font-medium"
            >
              Close Information
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
