---
name: iot-map-tile-clustering
description: >-
  High-Density Vehicle Marker Clustering (GPS & IoT Telemetry (Traccar, MQTT, WebSockets)). Use this skill when rendering large fleets smoothly on interactive maps.
---

# High-Density Vehicle Marker Clustering

- **Domain**: GPS & IoT Telemetry (Traccar, MQTT, WebSockets)
- **Standard**: Traccar GPS Integration, MQTT v5 Telemetry, WebSockets Real-Time Map Streaming, Geofencing

## 1. When to Use It
- Activate this skill whenever rendering large fleets smoothly on interactive maps.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (gps-iot)**:
   - Rendering large fleets smoothly on interactive maps.
   - Follow Traccar GPS Integration, MQTT v5 Telemetry, WebSockets Real-Time Map Streaming, Geofencing.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
