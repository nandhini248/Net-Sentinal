# NetSentinel – Python-Ready Backend Scaffold

This folder provides an optional, safe **simulation-mode** FastAPI backend that mirrors the frontend TypeScript ARP Detection Engine (`src/utils/arpEngine.ts`).

The React web application runs standalone right out of the box—you do **not** need to start this backend to present or demonstrate the dashboard.

## Setup Instructions

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

## Available Endpoints

- `GET /api/health` — Returns simulation status.
- `GET /api/devices` — Returns baseline IP-to-MAC records.
- `GET /api/alerts` — Lists alerts generated via evaluation requests.
- `POST /api/events/evaluate` — Evaluates a JSON payload (`sourceIp`, `claimedMac`, `isGratuitous`).

## Safety Notice

Do not perform real ARP spoofing or packet capture on any network without explicit written authorization from the network owner. For classroom labs, use an isolated virtual network.
