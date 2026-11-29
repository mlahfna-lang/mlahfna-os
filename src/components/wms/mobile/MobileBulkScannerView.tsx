/**
 * MLAHFNA-OS Mobile Scanner App - Bulk Scanning Handheld Module
 * React Native implementation using `react-native-vision-camera` (v4)
 * Supports continuous simultaneous multi-barcode/QR detection with neon bounding boxes
 * and a tactile Review List UI for warehouse operators.
 */

import React, { useState, useCallback, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  TextInput,
  SafeAreaView,
  StatusBar,
  Alert,
  Vibration,
  Dimensions,
  StyleSheet,
} from "react-native";
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useCodeScanner,
  Code,
} from "react-native-vision-camera";
import Svg, { Rect as SvgRect, Path as SvgPath, Text as SvgText, G } from "react-native-svg";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Palette: Midnight-to-Ice Blue + Neon Overlays
const PALETTE = {
  canvas: "#021024",
  surface: "#052659",
  primary: "#5483B3",
  muted: "#7DA0CA",
  ice: "#C1E8FF",
  neonCyan: "#00F0FF",
  neonGreen: "#00FF9D",
  danger: "#EF4444",
  warning: "#F59E0B",
};

export interface DetectedItem {
  id: string;
  code: string;
  type: string;
  timestamp: string;
  frame?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface MobileBulkScannerProps {
  apiBaseUrl?: string;
  defaultStage?: string;
  deviceId?: string;
  onBatchSubmitted?: (batch: { count: number; codes: string[] }) => void;
  onClose?: () => void;
}

export function MobileBulkScannerView({
  apiBaseUrl = "https://erp.mlahfna.com",
  defaultStage = "INSPECTION_RECEIPT",
  deviceId = "ZEBRA-TC52-01",
  onBatchSubmitted,
  onClose,
}: MobileBulkScannerProps) {
  // Permission & Device
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice("back");

  // Mode: "CAMERA" or "REVIEW"
  const [mode, setMode] = useState<"CAMERA" | "REVIEW">("CAMERA");

  // Live Detected codes in the active viewfinder frame
  const [liveDetections, setLiveDetections] = useState<Code[]>([]);

  // Accumulated list of captured unique codes
  const [capturedCodes, setCapturedCodes] = useState<Map<string, DetectedItem>>(
    new Map()
  );

  // Manual code input in review screen
  const [manualInput, setManualInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  // Sound/Haptic throttle ref
  const lastBeepRef = useRef<number>(0);

  // Multi-code scanner frame processor
  const codeScanner = useCodeScanner({
    codeTypes: ["qr", "code-128", "ean-13", "data-matrix", "itf"],
    onCodeScanned: (codes: Code[]) => {
      if (!codes || codes.length === 0) {
        setLiveDetections([]);
        return;
      }

      setLiveDetections(codes);

      // Light haptic burst when new codes come into view
      const now = Date.now();
      if (now - lastBeepRef.current > 600) {
        Vibration.vibrate(30);
        lastBeepRef.current = now;
      }

      // Automatically accumulate live detections into the capture set
      setCapturedCodes((prev) => {
        const next = new Map(prev);
        for (const item of codes) {
          const raw = item.value?.trim();
          if (raw && !next.has(raw)) {
            next.set(raw, {
              id: `${raw}-${now}`,
              code: raw,
              type: item.type,
              timestamp: new Date().toLocaleTimeString("fr-FR"),
              frame: item.frame,
            });
          }
        }
        return next;
      });
    },
  });

  // Capture Button Handler: Freeze camera and open Review Screen
  const handleCaptureBatch = useCallback(() => {
    if (capturedCodes.size === 0) {
      Alert.alert(
        "لا توجد كودات",
        "وجه الكاميرا نحو الكراتين واللصاقات أولاً لاكتشاف الأكواد تلقائياً."
      );
      return;
    }
    Vibration.vibrate([0, 50, 50, 50]);
    setMode("REVIEW");
  }, [capturedCodes]);

  // Remove single misread code
  const handleRemoveCode = useCallback((codeToRemove: string) => {
    setCapturedCodes((prev) => {
      const next = new Map(prev);
      next.delete(codeToRemove);
      return next;
    });
    Vibration.vibrate(25);
  }, []);

  // Add manual code
  const handleAddManualCode = useCallback(() => {
    const clean = manualInput.trim().toUpperCase();
    if (!clean) return;

    setCapturedCodes((prev) => {
      const next = new Map(prev);
      next.set(clean, {
        id: `MANUAL-${clean}-${Date.now()}`,
        code: clean,
        type: "MANUAL",
        timestamp: new Date().toLocaleTimeString("fr-FR"),
      });
      return next;
    });
    setManualInput("");
  }, [manualInput]);

  // Submit batch to backend API
  const handleSubmitBatch = async () => {
    const codeList = Array.from(capturedCodes.values()).map((c) => c.code);
    if (codeList.length === 0) {
      Alert.alert("خطأ", "قائمة الأكواد فارغة. أضف كوداً واحداً على الأقل.");
      return;
    }

    setIsSubmitting(true);
    setSubmissionError(null);

    try {
      const response = await fetch(`${apiBaseUrl}/api/wms/bulk-scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scanned_codes: codeList,
          target_stage: defaultStage,
          device_id: deviceId,
          location: "Depot Laayoune - Terminal B",
        }),
      });

      const resData = await response.json();

      if (!response.ok || !resData.success) {
        throw new Error(resData.error || "فشل إرسال الدفعة إلى الخادم المركزي");
      }

      Vibration.vibrate([0, 80, 80, 80]);
      Alert.alert(
        "تم التأكيد بنجاح",
        `تم تسجيل ${codeList.length} كود في نظام WMS ونقلها للمرحلة: ${defaultStage}`,
        [
          {
            text: "مسح دفعة جديدة",
            onPress: () => {
              setCapturedCodes(new Map());
              setMode("CAMERA");
            },
          },
        ]
      );

      if (onBatchSubmitted) {
        onBatchSubmitted({ count: codeList.length, codes: codeList });
      }
    } catch (err: any) {
      setSubmissionError(err.message || "حدث خطأ أثناء الاتصال بالخادم");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Permission fallback
  if (!hasPermission) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={PALETTE.canvas} />
        <View style={styles.permissionBox}>
          <Text style={styles.permissionTitle}>إذن الكاميرا مطلوب</Text>
          <Text style={styles.permissionSub}>
            يحتاج ماسح المستودع WMS إلى صلاحية الكاميرا لمسح كراتين وحاويات
            الأقمشة والملحفات بشكل متزامن.
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => requestPermission()}
          >
            <Text style={styles.primaryButtonText}>منح الإذن الآن</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Camera Hardware fallback
  if (!device) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.permissionTitle}>جهاز الكاميرا غير متوفر</Text>
      </SafeAreaView>
    );
  }

  // ==========================================
  // VIEW 1: LIVE CAMERA VIEW WITH NEON BOXES
  // ==========================================
  if (mode === "CAMERA") {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#000000" />

        {/* 1. Live Camera Stream */}
        <Camera
          style={StyleSheet.absoluteFillObject}
          device={device}
          isActive={true}
          codeScanner={codeScanner}
        />

        {/* 2. Real-time Neon Bounding Box Overlays */}
        <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
          <Svg style={StyleSheet.absoluteFillObject}>
            {liveDetections.map((detection, index) => {
              const frame = detection.frame;
              const x = frame ? frame.x : 50 + (index % 3) * 80;
              const y = frame ? frame.y : 180 + index * 70;
              const w = frame ? frame.width : 160;
              const h = frame ? frame.height : 60;
              const strokeColor =
                index % 2 === 0 ? PALETTE.neonCyan : PALETTE.neonGreen;

              return (
                <G key={`${detection.value}-${index}`}>
                  {/* Outer Glowing Neon Bounding Box */}
                  <SvgRect
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    rx={8}
                    fill="rgba(0, 240, 255, 0.08)"
                    stroke={strokeColor}
                    strokeWidth={2.5}
                    strokeDasharray="8 4"
                  />
                  {/* Corner Accent Brackets */}
                  <SvgPath
                    d={`M ${x} ${y + 15} L ${x} ${y} L ${x + 15} ${y}`}
                    stroke={PALETTE.ice}
                    strokeWidth={3.5}
                    fill="none"
                  />
                  <SvgPath
                    d={`M ${x + w - 15} ${y} L ${x + w} ${y} L ${x + w} ${y + 15}`}
                    stroke={PALETTE.ice}
                    strokeWidth={3.5}
                    fill="none"
                  />
                  {/* Code Tag Label */}
                  <SvgRect
                    x={x}
                    y={Math.max(10, y - 22)}
                    width={Math.min(w, 140)}
                    height={20}
                    rx={4}
                    fill={PALETTE.surface}
                    stroke={strokeColor}
                    strokeWidth={1}
                  />
                  <SvgText
                    x={x + 6}
                    y={Math.max(10, y - 22) + 14}
                    fill={PALETTE.ice}
                    fontSize={10}
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    {detection.value?.slice(0, 16)}
                  </SvgText>
                </G>
              );
            })}
          </Svg>
        </View>

        {/* 3. Top Status HUD */}
        <View style={styles.topHud}>
          <View style={styles.hudBadge}>
            <View style={styles.pulsingDot} />
            <Text style={styles.hudBadgeText}>
              الرصد المتزامن: {liveDetections.length} كود حي
            </Text>
          </View>
          <View style={styles.counterBadge}>
            <Text style={styles.counterNumber}>{capturedCodes.size}</Text>
            <Text style={styles.counterLabel}>مجموع الممسوح</Text>
          </View>
        </View>

        {/* 4. Bottom Capture Control Bar */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={onClose}
          >
            <Text style={styles.secondaryButtonText}>إلغاء</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.captureButton}
            onPress={handleCaptureBatch}
          >
            <View style={styles.captureButtonInner}>
              <Text style={styles.captureButtonText}>
                تثبيت ومراجعة ({capturedCodes.size})
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ==========================================
  // VIEW 2: REVIEW LIST SCREEN (DELETE MISREADS)
  // ==========================================
  const codeList = Array.from(capturedCodes.values());

  return (
    <SafeAreaView style={styles.reviewContainer}>
      <StatusBar barStyle="light-content" backgroundColor={PALETTE.canvas} />

      {/* Header */}
      <View style={styles.reviewHeader}>
        <View>
          <Text style={styles.reviewTitle}>مراجعة الدفعة الممسوحة</Text>
          <Text style={styles.reviewSub}>
            تحقق من الأكواد المستلمة واحذف أي كود تم التقاطه بالخطأ
          </Text>
        </View>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setMode("CAMERA")}
        >
          <Text style={styles.backButtonText}>+ مسح المزيد</Text>
        </TouchableOpacity>
      </View>

      {/* Manual Input Bar for Damaged Labels */}
      <View style={styles.manualInputRow}>
        <TextInput
          style={styles.manualTextInput}
          value={manualInput}
          onChangeText={setManualInput}
          placeholder="إدخال يدوي لكود تالف أو غير مقروء..."
          placeholderTextColor={PALETTE.muted}
          autoCapitalize="characters"
        />
        <TouchableOpacity
          style={styles.manualAddButton}
          onPress={handleAddManualCode}
        >
          <Text style={styles.manualAddButtonText}>إضافة</Text>
        </TouchableOpacity>
      </View>

      {/* Error Alert */}
      {submissionError && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{submissionError}</Text>
        </View>
      )}

      {/* Scanned List */}
      <FlatList
        data={codeList}
        keyExtractor={(item: DetectedItem) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item, index }: { item: DetectedItem; index: number }) => (
          <View style={styles.codeCard}>
            <View style={styles.codeCardLeft}>
              <View style={styles.indexCircle}>
                <Text style={styles.indexNumber}>{index + 1}</Text>
              </View>
              <View>
                <Text style={styles.codeValue}>{item.code}</Text>
                <View style={styles.badgeRow}>
                  <Text style={styles.typeBadge}>{item.type}</Text>
                  <Text style={styles.timeBadge}>{item.timestamp}</Text>
                </View>
              </View>
            </View>

            {/* Delete Single Code Button */}
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => handleRemoveCode(item.code)}
            >
              <Text style={styles.deleteButtonText}>حذف ✕</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      {/* Footer Submit Button (Min 56px touch target) */}
      <View style={styles.reviewFooter}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            isSubmitting && { opacity: 0.6 },
          ]}
          disabled={isSubmitting || codeList.length === 0}
          onPress={handleSubmitBatch}
        >
          <Text style={styles.submitButtonText}>
            {isSubmitting
              ? "جاري المعالجة والإرسال..."
              : `تأكيد وإرسال الدفعة (${codeList.length} كود)`}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  permissionBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: PALETTE.canvas,
  },
  permissionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: PALETTE.ice,
    marginBottom: 8,
    textAlign: "center",
  },
  permissionSub: {
    fontSize: 14,
    color: PALETTE.muted,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 22,
  },
  topHud: {
    position: "absolute",
    top: 48,
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  hudBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(5, 38, 89, 0.85)",
    borderColor: "rgba(0, 240, 255, 0.4)",
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  pulsingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: PALETTE.neonCyan,
    marginRight: 8,
  },
  hudBadgeText: {
    color: PALETTE.ice,
    fontSize: 12,
    fontWeight: "bold",
  },
  counterBadge: {
    backgroundColor: "rgba(5, 38, 89, 0.85)",
    borderColor: "rgba(84, 131, 179, 0.4)",
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    alignItems: "center",
  },
  counterNumber: {
    color: PALETTE.neonGreen,
    fontSize: 18,
    fontWeight: "bold",
    fontFamily: "monospace",
  },
  counterLabel: {
    color: PALETTE.muted,
    fontSize: 10,
  },
  bottomBar: {
    position: "absolute",
    bottom: 32,
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  captureButton: {
    flex: 1,
    height: 56,
    borderRadius: 28,
    backgroundColor: PALETTE.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: PALETTE.neonCyan,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  captureButtonInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  captureButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  secondaryButton: {
    width: 80,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(5, 38, 89, 0.85)",
    borderWidth: 1,
    borderColor: PALETTE.muted,
    justifyContent: "center",
    alignItems: "center",
  },
  secondaryButtonText: {
    color: PALETTE.ice,
    fontSize: 14,
  },
  reviewContainer: {
    flex: 1,
    backgroundColor: PALETTE.canvas,
  },
  reviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(84, 131, 179, 0.2)",
    backgroundColor: PALETTE.surface,
  },
  reviewTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: PALETTE.ice,
  },
  reviewSub: {
    fontSize: 11,
    color: PALETTE.muted,
    marginTop: 2,
  },
  backButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "rgba(84, 131, 179, 0.2)",
    borderWidth: 1,
    borderColor: PALETTE.primary,
  },
  backButtonText: {
    color: PALETTE.ice,
    fontSize: 12,
    fontWeight: "bold",
  },
  manualInputRow: {
    flexDirection: "row",
    padding: 12,
    gap: 8,
    backgroundColor: PALETTE.surface,
  },
  manualTextInput: {
    flex: 1,
    height: 48,
    borderRadius: 10,
    backgroundColor: PALETTE.canvas,
    borderWidth: 1,
    borderColor: "rgba(84, 131, 179, 0.3)",
    paddingHorizontal: 12,
    color: "#FFFFFF",
    fontFamily: "monospace",
    fontSize: 13,
  },
  manualAddButton: {
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: PALETTE.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  manualAddButtonText: {
    color: PALETTE.canvas,
    fontWeight: "bold",
  },
  errorBox: {
    margin: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "rgba(239, 68, 68, 0.15)",
    borderWidth: 1,
    borderColor: PALETTE.danger,
  },
  errorText: {
    color: PALETTE.danger,
    fontSize: 12,
  },
  listContent: {
    padding: 12,
    gap: 10,
  },
  codeCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: PALETTE.surface,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(84, 131, 179, 0.25)",
  },
  codeCardLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  indexCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(0, 240, 255, 0.15)",
    borderWidth: 1,
    borderColor: PALETTE.neonCyan,
    justifyContent: "center",
    alignItems: "center",
  },
  indexNumber: {
    color: PALETTE.neonCyan,
    fontSize: 11,
    fontFamily: "monospace",
    fontWeight: "bold",
  },
  codeValue: {
    color: PALETTE.ice,
    fontSize: 14,
    fontFamily: "monospace",
    fontWeight: "bold",
  },
  badgeRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: 4,
  },
  typeBadge: {
    fontSize: 10,
    color: PALETTE.neonCyan,
    backgroundColor: "rgba(0, 240, 255, 0.1)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  timeBadge: {
    fontSize: 10,
    color: PALETTE.muted,
  },
  deleteButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "rgba(239, 68, 68, 0.15)",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.35)",
  },
  deleteButtonText: {
    color: PALETTE.danger,
    fontSize: 12,
    fontWeight: "bold",
  },
  reviewFooter: {
    padding: 16,
    backgroundColor: PALETTE.surface,
    borderTopWidth: 1,
    borderTopColor: "rgba(84, 131, 179, 0.2)",
  },
  submitButton: {
    height: 56, // Min 56px touch target for glove/speed compliance
    borderRadius: 14,
    backgroundColor: PALETTE.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  submitButtonText: {
    color: PALETTE.canvas,
    fontSize: 16,
    fontWeight: "bold",
  },
  primaryButton: {
    height: 56,
    width: "100%",
    borderRadius: 14,
    backgroundColor: PALETTE.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  primaryButtonText: {
    color: PALETTE.canvas,
    fontSize: 16,
    fontWeight: "bold",
  },
});
