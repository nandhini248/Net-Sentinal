import {
  ArpEvent,
  DeviceNode,
  EvaluationResult,
  SecurityAlert,
} from '../types/network';

/**
 * Frontend simulation of the NetSentinel ARP Detection Engine.
 *
 * Design principle (per educational requirements):
 *  - Compare each incoming simulated ARP event against the known baseline IP-to-MAC mapping.
 *  - Escalate gateway MAC changes with gratuitous replies as High-severity probable spoofing.
 *  - Avoid treating every single MAC change as confirmed malicious activity:
 *    isolated non-gateway changes or hardware swaps are flagged as "Needs Verification" (Low/Medium).
 */

function formatNowTime(): string {
  const now = new Date();
  return now.toLocaleTimeString('en-GB', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

let alertSequence = 1003;
let eventSequence = 905;

export function nextAlertId(): string {
  return `ALT-${alertSequence++}`;
}

export function nextEventId(): string {
  return `EVT-${eventSequence++}`;
}

export interface IncomingArpClaim {
  sourceIp: string;
  claimedMac: string;
  targetIp: string;
  opcode: 'who-has' | 'is-at';
  isGratuitous: boolean;
  /** Optional educational context tag explaining why this simulated event happened */
  contextHint?: 'spoof_attack' | 'benign_nic_swap' | 'new_device' | 'custom';
}

export function evaluateArpClaim(
  claim: IncomingArpClaim,
  devices: DeviceNode[]
): { event: ArpEvent; result: EvaluationResult } {
  const timestamp = formatNowTime();
  const normalizedIp = claim.sourceIp.trim();
  const normalizedMac = claim.claimedMac.trim().toUpperCase();
  const baselineDevice = devices.find((d) => d.ip === normalizedIp && !d.isSimulatedAttacker);

  // Case 1: Known baseline device with matching MAC
  if (baselineDevice && baselineDevice.baselineMac.toUpperCase() === normalizedMac) {
    const reason = 'IP-to-MAC mapping matches the trusted baseline table.';
    return {
      event: {
        id: nextEventId(),
        timestamp,
        sourceIp: normalizedIp,
        claimedMac: normalizedMac,
        targetIp: claim.targetIp,
        opcode: claim.opcode,
        isGratuitous: claim.isGratuitous,
        verdict: 'normal',
        reason,
      },
      result: {
        verdict: 'normal',
        reason,
        updatedDeviceStatus: 'normal',
      },
    };
  }

  // Case 2: New device not yet present in the baseline
  if (!baselineDevice) {
    const reason =
      'Unseen IP-to-MAC pair joined the simulated LAN. Logged for inventory review (not assumed malicious).';
    const alert: SecurityAlert = {
      id: nextAlertId(),
      title: 'New Unverified Device Detected',
      detectedIp: normalizedIp,
      originalMac: 'Not in Baseline',
      newMac: normalizedMac,
      detectedAt: timestamp,
      severity: 'Low',
      classification: 'new_device',
      description: `A simulated host claiming ${normalizedIp} (${normalizedMac}) appeared on the segment without an existing baseline entry. New devices can be legitimate guests or unauthorized hardware.`,
      mitigation:
        'Confirm the host identity against DHCP leases or asset records before adding it to the trusted baseline.',
      isMaliciousConfirmed: false,
      status: 'Investigating',
      packetType: claim.isGratuitous ? 'ARP Reply (Gratuitous)' : 'ARP Reply',
    };

    return {
      event: {
        id: nextEventId(),
        timestamp,
        sourceIp: normalizedIp,
        claimedMac: normalizedMac,
        targetIp: claim.targetIp,
        opcode: claim.opcode,
        isGratuitous: claim.isGratuitous,
        verdict: 'info',
        reason,
      },
      result: {
        verdict: 'info',
        reason,
        alert,
        updatedDeviceStatus: 'review',
      },
    };
  }

  // Case 3: Gateway IP claimed by an unexpected MAC address -> HIGH severity MitM risk
  if (baselineDevice.isGateway) {
    const reason = claim.isGratuitous
      ? `Critical mismatch: Default gateway ${normalizedIp} claimed by unexpected MAC ${normalizedMac} via unsolicited ARP reply. High likelihood of ARP spoofing / MitM interception.`
      : `Default gateway ${normalizedIp} advertised unexpected MAC ${normalizedMac}, replacing trusted baseline ${baselineDevice.baselineMac}.`;

    const alert: SecurityAlert = {
      id: nextAlertId(),
      title: 'Suspected Gateway ARP Spoofing',
      detectedIp: normalizedIp,
      originalMac: baselineDevice.baselineMac,
      newMac: normalizedMac,
      detectedAt: timestamp,
      severity: 'High',
      classification: 'probable_spoofing',
      description: `Gateway IP ${normalizedIp} changed from baseline MAC ${baselineDevice.baselineMac} to ${normalizedMac}. If accepted by hosts, outbound traffic can be secretly routed through an attacker node (Man-in-the-Middle).`,
      mitigation:
        'Verify switch port MAC tables immediately, isolate the offending port, validate the real router hardware address, and enable Dynamic ARP Inspection (DAI) or static gateway ARP entries.',
      isMaliciousConfirmed: false, // Even high-risk detections warrant analyst verification
      status: 'Active',
      packetType: claim.isGratuitous ? 'ARP Reply (Gratuitous)' : 'ARP Reply',
    };

    return {
      event: {
        id: nextEventId(),
        timestamp,
        sourceIp: normalizedIp,
        claimedMac: normalizedMac,
        targetIp: claim.targetIp,
        opcode: claim.opcode,
        isGratuitous: claim.isGratuitous,
        verdict: 'suspicious',
        reason,
      },
      result: {
        verdict: 'suspicious',
        reason,
        alert,
        updatedDeviceStatus: 'suspicious',
      },
    };
  }

  // Case 4: Non-gateway host changed MAC with gratuitous flood / duplicate conflict -> Medium
  if (claim.isGratuitous && claim.contextHint !== 'benign_nic_swap') {
    const reason = `Unsolicited ARP reply changed non-gateway host ${normalizedIp} from ${baselineDevice.baselineMac} to ${normalizedMac}. Needs conflict investigation.`;

    const alert: SecurityAlert = {
      id: nextAlertId(),
      title: 'Suspicious Non-Gateway MAC Change',
      detectedIp: normalizedIp,
      originalMac: baselineDevice.baselineMac,
      newMac: normalizedMac,
      detectedAt: timestamp,
      severity: 'Medium',
      classification: 'duplicate_mapping',
      description: `Host ${baselineDevice.name} (${normalizedIp}) emitted a gratuitous ARP reply with a different MAC address (${normalizedMac}). This may indicate a duplicate IP conflict or lateral spoofing attempt.`,
      mitigation:
        'Cross-check DHCP assignment history and verify whether a second device accidentally received the same static IP before taking containment action.',
      isMaliciousConfirmed: false,
      status: 'Active',
      packetType: 'ARP Reply (Gratuitous)',
    };

    return {
      event: {
        id: nextEventId(),
        timestamp,
        sourceIp: normalizedIp,
        claimedMac: normalizedMac,
        targetIp: claim.targetIp,
        opcode: claim.opcode,
        isGratuitous: claim.isGratuitous,
        verdict: 'suspicious',
        reason,
      },
      result: {
        verdict: 'suspicious',
        reason,
        alert,
        updatedDeviceStatus: 'suspicious',
      },
    };
  }

  // Case 5: Single non-gateway MAC change without aggressive gratuitous reply -> Low / Review (NOT confirmed malicious)
  const reason = `MAC address changed on ${baselineDevice.name} (${normalizedIp}) without gateway impact. Classified as needs verification to avoid false positives.`;
  const alert: SecurityAlert = {
    id: nextAlertId(),
    title: 'Benign-Looking MAC Change (Review)',
    detectedIp: normalizedIp,
    originalMac: baselineDevice.baselineMac,
    newMac: normalizedMac,
    detectedAt: timestamp,
    severity: 'Low',
    classification: 'needs_verification',
    description: `${baselineDevice.name} (${normalizedIp}) presented ${normalizedMac} instead of baseline ${baselineDevice.baselineMac}. Legitimate events like DHCP renewals, USB docks, virtual adapters, or NIC replacements commonly cause this behavior.`,
    mitigation:
      'Confirm whether the change was planned. If verified legitimate, approve the new MAC to update the trusted baseline and avoid false-positive noise.',
    isMaliciousConfirmed: false,
    status: 'Investigating',
    packetType: 'ARP Reply',
  };

  return {
    event: {
      id: nextEventId(),
      timestamp,
      sourceIp: normalizedIp,
      claimedMac: normalizedMac,
      targetIp: claim.targetIp,
      opcode: claim.opcode,
      isGratuitous: claim.isGratuitous,
      verdict: 'review',
      reason,
    },
    result: {
      verdict: 'review',
      reason,
      alert,
      updatedDeviceStatus: 'review',
    },
  };
}
