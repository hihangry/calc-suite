import type { CurrencyCode } from "../types/calculator";

export interface QuoteLineItem {
  id: string;
  title: string;
  description: string;
  qty: number;
  unitPrice: number;
}

export interface ClientQuote {
  businessName: string;
  businessContact: string;
  clientName: string;
  quoteNumber: string;
  issueDate: string;
  validUntil: string;
  currency: CurrencyCode;
  discountPercent: number;
  taxPercent: number;
  depositPercent: number;
  notes: string;
  items: QuoteLineItem[];
}

export function calculateQuoteTotals(quote: ClientQuote) {
  const subtotal = quote.items.reduce(
    (sum, item) => sum + Math.max(0, item.qty) * Math.max(0, item.unitPrice),
    0
  );
  const discountAmount = subtotal * (Math.max(0, quote.discountPercent) / 100);
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const taxAmount = afterDiscount * (Math.max(0, quote.taxPercent) / 100);
  const grandTotal = afterDiscount + taxAmount;
  const depositDue = grandTotal * (Math.min(100, Math.max(0, quote.depositPercent)) / 100);
  const balanceDue = Math.max(0, grandTotal - depositDue);

  return {
    subtotal,
    discountAmount,
    taxAmount,
    grandTotal,
    depositDue,
    balanceDue,
  };
}

export function encodeQuoteToHash(quote: ClientQuote): string {
  const json = JSON.stringify(quote);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeQuoteFromHash(encoded: string): ClientQuote | null {
  try {
    const padded = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + "=".repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as ClientQuote;
    if (!parsed || !Array.isArray(parsed.items)) return null;
    return parsed;
  } catch {
    return null;
  }
}
