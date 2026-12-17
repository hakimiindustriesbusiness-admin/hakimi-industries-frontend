export interface PhoneCountryCodeOption {
  value: string;
  label: string;
}

export const DEFAULT_PHONE_COUNTRY_CODE = "+91";

/** Dial codes only — used in the shared phone field. */
export const PHONE_COUNTRY_CODE_OPTIONS: PhoneCountryCodeOption[] = [
  { value: "+91", label: "+91" },
  { value: "+971", label: "+971" },
  { value: "+1", label: "+1" },
  { value: "+44", label: "+44" },
  { value: "+966", label: "+966" },
  { value: "+974", label: "+974" },
  { value: "+973", label: "+973" },
  { value: "+968", label: "+968" },
  { value: "+965", label: "+965" },
  { value: "+61", label: "+61" },
  { value: "+49", label: "+49" },
  { value: "+33", label: "+33" },
];