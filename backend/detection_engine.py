"""NetSentinel Python Detection Engine (Educational Reference).

Evaluates incoming ARP IP-to-MAC claims against a trusted baseline map.
Differentiates between normal mappings, high-severity gateway spoofing risks,
and low-severity non-gateway changes requiring human verification.
"""

from dataclasses import dataclass
from datetime import datetime
from typing import Dict, List, Optional


@dataclass
class BaselineDevice:
    ip: str
    mac: str
    name: str
    is_gateway: bool = False


class ArpDetectionEngine:
    def __init__(self, baseline: Dict[str, BaselineDevice]) -> None:
        self.baseline = baseline
        self._alert_seq = 1003

    def _next_alert_id(self) -> str:
        alert_id = f"ALT-{self._alert_seq}"
        self._alert_seq += 1
        return alert_id

    def evaluate_claim(
        self,
        source_ip: str,
        claimed_mac: str,
        is_gratuitous: bool = False,
    ) -> dict:
        ip = source_ip.strip()
        mac = claimed_mac.strip().upper()
        now = datetime.now().strftime("%H:%M:%S")
        entry = self.baseline.get(ip)

        if entry is None:
            return {
                "verdict": "info",
                "reason": "Unseen IP-to-MAC pair logged for inventory review.",
                "alert": {
                    "id": self._next_alert_id(),
                    "title": "New Unverified Device Detected",
                    "detectedIp": ip,
                    "originalMac": "Not in Baseline",
                    "newMac": mac,
                    "detectedAt": now,
                    "severity": "Low",
                    "status": "Investigating",
                    "description": f"Device {ip} ({mac}) is not yet registered in the baseline table.",
                },
            }

        if entry.mac.upper() == mac:
            return {
                "verdict": "normal",
                "reason": "Matches trusted baseline IP-to-MAC mapping.",
                "alert": None,
            }

        if entry.is_gateway:
            return {
                "verdict": "suspicious",
                "reason": "Default gateway IP claimed by unexpected MAC address.",
                "alert": {
                    "id": self._next_alert_id(),
                    "title": "Suspected Gateway ARP Spoofing",
                    "detectedIp": ip,
                    "originalMac": entry.mac,
                    "newMac": mac,
                    "detectedAt": now,
                    "severity": "High",
                    "status": "Active",
                    "description": (
                        f"Gateway {ip} changed from baseline {entry.mac} to {mac}. "
                        "Verify switch ports immediately to rule out a Man-in-the-Middle attack."
                    ),
                },
            }

        return {
            "verdict": "suspicious" if is_gratuitous else "review",
            "reason": "Non-gateway MAC change flagged for analyst verification.",
            "alert": {
                "id": self._next_alert_id(),
                "title": (
                    "Suspicious Non-Gateway MAC Change"
                    if is_gratuitous
                    else "Benign-Looking MAC Change (Review)"
                ),
                "detectedIp": ip,
                "originalMac": entry.mac,
                "newMac": mac,
                "detectedAt": now,
                "severity": "Medium" if is_gratuitous else "Low",
                "status": "Active" if is_gratuitous else "Investigating",
                "description": (
                    f"Host {entry.name} ({ip}) changed from {entry.mac} to {mac}. "
                    "Confirm DHCP leases or hardware swaps before marking malicious."
                ),
            },
        }


def default_simulated_baseline() -> Dict[str, BaselineDevice]:
    entries: List[BaselineDevice] = [
        BaselineDevice("192.168.1.1", "00:1A:2B:3C:4D:01", "Router / Gateway", is_gateway=True),
        BaselineDevice("192.168.1.10", "AA:BB:CC:11:22:33", "Student Laptop (Victim)"),
        BaselineDevice("192.168.1.15", "AA:BB:CC:44:55:66", "Analyst Phone"),
        BaselineDevice("192.168.1.20", "AA:BB:CC:77:88:99", "Desktop-PC"),
        BaselineDevice("192.168.1.25", "AA:BB:CC:AA:BB:CC", "Conference Display"),
        BaselineDevice("192.168.1.30", "AA:BB:CC:DD:EE:FF", "Lab Security Camera"),
        BaselineDevice("192.168.1.45", "00:24:D7:19:82:10", "Office Printer"),
    ]
    return {item.ip: item for item in entries}
