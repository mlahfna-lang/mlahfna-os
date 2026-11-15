# GPS & IoT Telemetry (Traccar, MQTT, WebSockets) — Domain Rules

**Standard**: Traccar GPS Integration, MQTT v5 Telemetry, WebSockets Real-Time Map Streaming, Geofencing

## Mandatory Domain Directives
- **Traccar Server REST & WebSocket Integration** (`iot-traccar-api-integration`): Syncing fleet devices, positions, and geofence events from Traccar.
- **MQTT v5 Telemetry Ingestion Pipeline** (`iot-mqtt-broker-ingestion`): Subscribing to IoT sensor topics (cold-chain temperature, GPS, fuel) securely.
- **Real-Time Fleet Map WebSocket Streaming** (`iot-websocket-live-tracking`): Broadcasting live delivery vehicle coordinates to the ERP dispatch map.
- **Polygon Geofencing & Arrival Notifications** (`iot-geofence-warehouse-alerts`): Triggering automated alerts when trucks enter or leave warehouse zones.
- **Cold-Chain Temperature & Humidity Monitoring** (`iot-cold-chain-temperature`): Alerting immediately when refrigerated transport exceeds safe thresholds.
- **Delivery Route Sequencing & ETA Calculation** (`iot-route-optimization-eta`): Computing optimal multi-stop delivery routes across Moroccan cities.
- **Harsh Braking, Speeding & Idling Telemetry** (`iot-driver-behavior-scoring`): Scoring driver safety and fuel efficiency from accelerometer/GPS data.
- **Fuel Level Sensor & Theft Detection** (`iot-fuel-consumption-anomaly`): Detecting sudden fuel drops and correlating with refueling receipts.
- **Dead-Zone Store-and-Forward Buffering** (`iot-offline-telemetry-buffering`): Handling delayed GPS bursts when vehicles regain cellular coverage.
- **IoT Device Authentication & Token Rotation** (`iot-device-auth-mtls`): Securing MQTT and HTTP device endpoints with per-device credentials.
- **Automated Trip Log & Mileage Calculation** (`iot-trip-mileage-reconciliation`): Calculating daily kilometers traveled per vehicle for accounting cost allocation.
- **GPS-Stamped Proof of Delivery (PoD)** (`iot-proof-of-delivery-gps`): Verifying that delivery completion coordinates match customer locations.
- **Time-Series Telemetry Downsampling & Archival** (`iot-telemetry-downsampling`): Compressing raw high-frequency GPS points into clean trip polylines.
- **Odometer & Engine-Hour Maintenance Triggers** (`iot-vehicle-maintenance-alerts`): Scheduling preventive fleet maintenance based on live odometer readings.
- **Multi-Tenant MQTT Topic Namespace Design** (`iot-mqtt-topic-hierarchy`): Structuring topics as mlahfna/{companyId}/fleet/{deviceId}/telemetry.
- **Device Connectivity Watchdog & Last-Seen Status** (`iot-heartbeat-offline-watchdog`): Detecting disconnected GPS trackers or tampered power lines.
- **High-Density Vehicle Marker Clustering** (`iot-map-tile-clustering`): Rendering large fleets smoothly on interactive maps.
- **Nearest-Vehicle Dispatch Assignment** (`iot-dispatch-order-assignment`): Matching urgent orders to the closest available delivery vehicle.
- **Telemetry Outlier Filtering & Kalman Smoothing** (`iot-sensor-calibration-validation`): Filtering GPS multipath jumps and noisy sensor spikes.
- **Transport Manifest & Fleet Audit Logs** (`iot-regulatory-transport-logs`): Maintaining historical route records for logistics compliance.
