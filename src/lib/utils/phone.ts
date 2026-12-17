import {
  DEFAULT_PHONE_COUNTRY_CODE,
  PHONE_COUNTRY_CODE_OPTIONS,
} from "@/lib/constants/phone-country-codes.constants";

const sortedDialCodes = [...PHONE_COUNTRY_CODE_OPTIONS]
  .map((o) => o.value)
  .sort((a, b) => b.length - a.length);

export function combinePhone(countryCode: string, nationalNumber: string): string {
  const digits = nationalNumber.replace(/\D/g, "");
  if (!digits) return "";
  const code = countryCode.startsWith("+") ? countryCode : `+${countryCode}`;
  return `${code}${digits}`;
}

export function parseStoredPhone(phone?: string | null): {
  countryCode: string;
  nationalNumber: string;
} {
  const raw = (phone ?? "").trim();
  if (!raw) {
    return { countryCode: DEFAULT_PHONE_COUNTRY_CODE, nationalNumber: "" };
  }

  if (raw.startsWith("+")) {
    const match = sortedDialCodes.find((code) => raw.startsWith(code));
    if (match) {
      return {
        countryCode: match,
        nationalNumber: raw.slice(match.length).replace(/\D/g, ""),
      };
    }
  }

  return {
    countryCode: DEFAULT_PHONE_COUNTRY_CODE,
    nationalNumber: raw.replace(/\D/g, ""),
  };
}

export function formatPhoneDisplay(phone?: string | null): string {
  const trimmed = (phone ?? "").trim();
  return trimmed || "—";
}