import { describe, it, expect } from "vitest";
import { parseVoiceIntent } from "../useVoiceAssistant";

describe("useVoiceAssistant - Voice Intent Parser", () => {
  it("parses 'Receive' command in English, French, and Arabic", () => {
    expect(parseVoiceIntent("Receive").intent).toBe("RECEIVE");
    expect(parseVoiceIntent("receive mode").intent).toBe("RECEIVE");
    expect(parseVoiceIntent("Recevoir").intent).toBe("RECEIVE");
    expect(parseVoiceIntent("mode reception").intent).toBe("RECEIVE");
    expect(parseVoiceIntent("استلام").intent).toBe("RECEIVE");
    expect(parseVoiceIntent("بدء الاستلام").intent).toBe("RECEIVE");
  });

  it("parses 'Confirm' command in English, French, and Arabic", () => {
    expect(parseVoiceIntent("Confirm").intent).toBe("CONFIRM");
    expect(parseVoiceIntent("confirm batch").intent).toBe("CONFIRM");
    expect(parseVoiceIntent("Submit").intent).toBe("CONFIRM");
    expect(parseVoiceIntent("Validate").intent).toBe("CONFIRM");
    expect(parseVoiceIntent("Confirmer").intent).toBe("CONFIRM");
    expect(parseVoiceIntent("Valider").intent).toBe("CONFIRM");
    expect(parseVoiceIntent("تأكيد").intent).toBe("CONFIRM");
    expect(parseVoiceIntent("إرسال").intent).toBe("CONFIRM");
  });

  it("parses 'Quantity 10' numeric commands", () => {
    const res1 = parseVoiceIntent("Quantity 10");
    expect(res1.intent).toBe("QUANTITY");
    expect(res1.quantity).toBe(10);

    const res2 = parseVoiceIntent("qty 25");
    expect(res2.intent).toBe("QUANTITY");
    expect(res2.quantity).toBe(25);

    const res3 = parseVoiceIntent("Quantité 40");
    expect(res3.intent).toBe("QUANTITY");
    expect(res3.quantity).toBe(40);

    const res4 = parseVoiceIntent("الكمية 50");
    expect(res4.intent).toBe("QUANTITY");
    expect(res4.quantity).toBe(50);

    const res5 = parseVoiceIntent("Set quantity to 15");
    expect(res5.intent).toBe("QUANTITY");
    expect(res5.quantity).toBe(15);
  });

  it("parses spoken word quantities (e.g. 'Quantity ten', 'Quantité cinq')", () => {
    const res1 = parseVoiceIntent("Quantity ten");
    expect(res1.intent).toBe("QUANTITY");
    expect(res1.quantity).toBe(10);

    const res2 = parseVoiceIntent("Quantité cinq");
    expect(res2.intent).toBe("QUANTITY");
    expect(res2.quantity).toBe(5);

    const res3 = parseVoiceIntent("Quantity twenty");
    expect(res3.intent).toBe("QUANTITY");
    expect(res3.quantity).toBe(20);
  });

  it("parses standalone numbers as quantity", () => {
    const res = parseVoiceIntent("12");
    expect(res.intent).toBe("QUANTITY");
    expect(res.quantity).toBe(12);
  });

  it("parses 'Clear' and 'Cancel' commands", () => {
    expect(parseVoiceIntent("Clear").intent).toBe("CLEAR");
    expect(parseVoiceIntent("Reset").intent).toBe("CLEAR");
    expect(parseVoiceIntent("مسح").intent).toBe("CLEAR");

    expect(parseVoiceIntent("Cancel").intent).toBe("CANCEL");
    expect(parseVoiceIntent("Close").intent).toBe("CANCEL");
    expect(parseVoiceIntent("إلغاء").intent).toBe("CANCEL");
  });

  it("returns UNKNOWN for unrecognized phrases", () => {
    expect(parseVoiceIntent("hello good morning").intent).toBe("UNKNOWN");
    expect(parseVoiceIntent("where is the truck").intent).toBe("UNKNOWN");
  });
});
