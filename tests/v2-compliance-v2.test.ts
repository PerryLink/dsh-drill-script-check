import { describe, it, expect } from 'vitest';
import { runDrillScriptCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-drill-script-check v2 compliance', () => {
  it('blocks drill script missing safety abort protocol', () => {
    const res = runDrillScriptCheckV2(
      { docId: 'DR-1', text: 'Fire evacuation drill', fields: { hasSafetyAbortProtocol: false } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.passedDeterministicGate).toBe(false);
    expect(res.deterministicFindings[0]?.ruleId).toBe('DRILL-SAFETY-01');
  });
});
