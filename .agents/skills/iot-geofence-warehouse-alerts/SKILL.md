---
name: iot-geofence-warehouse-alerts
description: >-
  Polygon Geofencing & Arrival Notifications (GPS & IoT Telemetry (Traccar, MQTT, WebSockets)). Use this skill when triggering automated alerts when trucks enter or leave warehouse zones.
---

# Polygon Geofencing & Arrival Notifications

- **Domain**: GPS & IoT Telemetry (Traccar, MQTT, WebSockets)
- **Standard**: Traccar GPS Integration, MQTT v5 Telemetry, WebSockets Real-Time Map Streaming, Geofencing

## 1. When to Use It
- Activate this skill whenever triggering automated alerts when trucks enter or leave warehouse zones.
- Apply during architecture design, implementation, code review, and automated security auditing in **Mlahfna OS**.

## 2. Best Practices & Implementation Standards
1. **Strict Type Safety**: Never use `any`. All inputs, outputs, and domain models must use strict TypeScript types and Zod schemas.
2. **Security & Tenant Isolation**: Enforce OWASP controls, RBAC permission checks, and `companyId` multi-tenant scoping on all operations.
3. **Domain Excellence (gps-iot)**:
   - Triggering automated alerts when trucks enter or leave warehouse zones.
   - Follow Traccar GPS Integration, MQTT v5 Telemetry, WebSockets Real-Time Map Streaming, Geofencing.
4. **Verification Checklist**:
   - Validate with `npx tsc --noEmit` and `npm run lint`.
   - Ensure structured error handling (`{ success: false, error: "message" }`) and zero raw database/stack trace leaks.
