export interface FeeTierPricing {
  earlyBirdInr: number;
  regularInr: number;
  earlyBirdUsd: number;
  regularUsd: number;
}

export interface AccommodationPricing {
  priceInr: number;
  priceUsd: number;
}

export interface CalculatedConferenceFee {
  isEarlyBird: boolean;
  currency: "INR" | "USD";
  unitFee: number;
  participantsSubtotal: number;
  accommodationFee: number;
  totalAmount: number;
}

export function isEarlyBirdActive(
  earlyBirdDeadline: Date | null | undefined,
  now: Date = new Date()
): boolean {
  if (!earlyBirdDeadline) return true;
  return now <= earlyBirdDeadline;
}

export function calculateConferenceFee(params: {
  category: FeeTierPricing;
  currency: "INR" | "USD";
  participantCount: number;
  earlyBirdDeadline: Date | null | undefined;
  accommodation?: AccommodationPricing | null;
  accommodationEnabled?: boolean;
  now?: Date;
}): CalculatedConferenceFee {
  const earlyBird = isEarlyBirdActive(params.earlyBirdDeadline, params.now);
  const count = Math.max(1, Math.min(10, Math.trunc(params.participantCount || 1)));

  const unitFee =
    params.currency === "USD"
      ? earlyBird
        ? params.category.earlyBirdUsd
        : params.category.regularUsd
      : earlyBird
      ? params.category.earlyBirdInr
      : params.category.regularInr;

  const accommodationFee =
    params.accommodationEnabled && params.accommodation
      ? params.currency === "USD"
        ? params.accommodation.priceUsd
        : params.accommodation.priceInr
      : 0;

  const participantsSubtotal = unitFee * count;
  return {
    isEarlyBird: earlyBird,
    currency: params.currency,
    unitFee,
    participantsSubtotal,
    accommodationFee,
    totalAmount: participantsSubtotal + accommodationFee,
  };
}
