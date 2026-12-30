"""NetSentinel FastAPI Backend Starter (Simulation Mode).

NOTE: Runs purely against simulated JSON payloads by default.
Never perform unauthorized ARP spoofing or packet capture on networks you do not own.
"""

from typing import List
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from detection_engine import ArpDetectionEngine, default_simulated_baseline

app = FastAPI(title="NetSentinel Backend API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

engine = ArpDetectionEngine(default_simulated_baseline())
alerts_store: List[dict] = []


class ArpEventPayload(BaseModel):
    sourceIp: str
    claimedMac: str
    isGratuitous: bool = False


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok", "mode": "educational-simulation"}


@app.get("/api/devices")
def list_devices() -> list:
    return [
        {
            "ip": d.ip,
            "baselineMac": d.mac,
            "name": d.name,
            "isGateway": d.is_gateway,
        }
        for d in engine.baseline.values()
    ]


@app.get("/api/alerts")
def list_alerts() -> list:
    return alerts_store


@app.post("/api/events/evaluate")
def evaluate_event(payload: ArpEventPayload) -> dict:
    result = engine.evaluate_claim(
        source_ip=payload.sourceIp,
        claimed_mac=payload.claimedMac,
        is_gratuitous=payload.isGratuitous,
    )
    if result["alert"] is not None:
        alerts_store.insert(0, result["alert"])
    return result
