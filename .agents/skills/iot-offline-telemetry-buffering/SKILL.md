---
name: iot-offline-telemetry-buffering
description: >-
  Dead-Zone Store-and-Forward Buffering (GPS & IoT Telemetry (Traccar, MQTT, WebSockets)). Use this skill when handling delayed GPS bursts when vehicles regain cellular coverage.
---

# Dead-Zone Store-and-Forward Buffering

- **Domain**: GPS & IoT Telemetry (Traccar, MQTT, WebSockets)
- **Standard**: Traccar GPS Integration, MQTT v5 Telemetry, WebSockets Real-Time Map Streaming, Geofencing

## 1. When to Use It
- Activate this skill whenever handling delayed GPS bursts when vehicles regain cellular coverage.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (gps-iot)**:
   - Handling delayed GPS bursts when vehicles regain cellular coverage.
   - Follow Traccar GPS Integration, MQTT v5 Telemetry, WebSockets Real-Time Map Streaming, Geofencing.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
