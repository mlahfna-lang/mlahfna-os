# AI & Computer Vision (Python, YOLOv8, FastAPI, RTSP) — Domain Rules

**Standard**: Ultralytics YOLOv8, OpenCV, FastAPI Async Microservice, RTSP Stream Ingestion, Edge/GPU Inference

## Mandatory Domain Directives
- **YOLOv8 Real-Time Object & Stock Detection** (`ai-yolov8-object-detection`): Running YOLOv8 inference for warehouse inventory counting and safety monitoring.
- **Resilient RTSP Camera Stream Ingestion** (`ai-rtsp-stream-ingestion`): Capturing IP camera streams with auto-reconnect and frame buffer management.
- **FastAPI Async Vision Microservice** (`ai-fastapi-inference-service`): Exposing typed REST/WebSocket endpoints for AI inference results.
- **Automated Warehouse Pallet & Carton Counting** (`ai-warehouse-box-counting`): Detecting and counting incoming/outgoing stock units on loading docks.
- **Optical Character Recognition (OCR) for Supplier Invoices** (`ai-ocr-invoice-extraction`): Extracting ICE, IF, line items, and totals from scanned Moroccan invoices.
- **Worker PPE & Safety Zone Detection** (`ai-ppe-safety-compliance`): Detecting helmets, high-vis vests, and restricted zone intrusions.
- **Moroccan License Plate Recognition (ANPR)** (`ai-license-plate-anpr`): Recognizing fleet vehicle plates at warehouse gates for automated check-in.
- **ONNX & TensorRT Model Quantization** (`ai-onnx-tensorrt-optimization`): Accelerating YOLO inference latency on edge and GPU hardware.
- **Intelligent Motion-Triggered Frame Sampling** (`ai-frame-sampling-throttling`): Processing frames only when motion occurs to save compute.
- **Signed AI Alert Webhook Dispatch to Mlahfna OS** (`ai-webhook-event-dispatch`): Pushing verified detection events and snapshots to the main ERP.
- **Camera-Based Barcode & QR Decoding** (`ai-barcode-qr-vision`): Decoding 1D/2D barcodes rapidly from camera frames.
- **Custom Dataset Annotation & Augmentation** (`ai-dataset-curation-yolo`): Curating training datasets for local product packaging and textiles.
- **NMS & Confidence Threshold Calibration** (`ai-confidence-threshold-tuning`): Minimizing false positives with class-specific confidence thresholds.
- **Region of Interest (ROI) Polygon Masking** (`ai-roi-polygon-filtering`): Restricting detections to specific conveyor belts or gate zones.
- **Multi-Object Tracking with ByteTrack** (`ai-object-tracking-bytetrack`): Assigning persistent track IDs across frames to prevent double counting.
- **Annotated Detection Snapshot Archival** (`ai-snapshot-evidence-storage`): Saving bounding-box annotated thumbnails for audit verification.
- **Time-Series Inventory Demand Forecasting** (`ai-demand-forecasting-ml`): Predicting seasonal stock replenishment needs from historical sales.
- **Inventory Shrinkage & Anomaly Detection** (`ai-anomaly-detection-losses`): Flagging unusual stock adjustments or POS discrepancies.
- **CUDA & Batch Inference Memory Management** (`ai-gpu-memory-management`): Preventing OOM crashes during multi-camera concurrent inference.
- **Automated Face Blurring for Privacy Compliance** (`ai-privacy-face-blurring`): Anonymizing faces in stored warehouse footage per Moroccan Law 09-08.
