/** Indian states / UTs for place-of-supply selection until a state-master API is available. */
export const INDIAN_STATE_OPTIONS = [
  { value: "01", label: "Jammu and Kashmir", stateName: "Jammu and Kashmir" },
  { value: "02", label: "Himachal Pradesh", stateName: "Himachal Pradesh" },
  { value: "03", label: "Punjab", stateName: "Punjab" },
  { value: "04", label: "Chandigarh", stateName: "Chandigarh" },
  { value: "05", label: "Uttarakhand", stateName: "Uttarakhand" },
  { value: "06", label: "Haryana", stateName: "Haryana" },
  { value: "07", label: "Delhi", stateName: "Delhi" },
  { value: "08", label: "Rajasthan", stateName: "Rajasthan" },
  { value: "09", label: "Uttar Pradesh", stateName: "Uttar Pradesh" },
  { value: "10", label: "Bihar", stateName: "Bihar" },
  { value: "11", label: "Sikkim", stateName: "Sikkim" },
  { value: "12", label: "Arunachal Pradesh", stateName: "Arunachal Pradesh" },
  { value: "13", label: "Nagaland", stateName: "Nagaland" },
  { value: "14", label: "Manipur", stateName: "Manipur" },
  { value: "15", label: "Mizoram", stateName: "Mizoram" },
  { value: "16", label: "Tripura", stateName: "Tripura" },
  { value: "17", label: "Meghalaya", stateName: "Meghalaya" },
  { value: "18", label: "Assam", stateName: "Assam" },
  { value: "19", label: "West Bengal", stateName: "West Bengal" },
  { value: "20", label: "Jharkhand", stateName: "Jharkhand" },
  { value: "21", label: "Odisha", stateName: "Odisha" },
  { value: "22", label: "Chhattisgarh", stateName: "Chhattisgarh" },
  { value: "23", label: "Madhya Pradesh", stateName: "Madhya Pradesh" },
  { value: "24", label: "Gujarat", stateName: "Gujarat" },
  { value: "26", label: "Dadra and Nagar Haveli and Daman and Diu", stateName: "Dadra and Nagar Haveli and Daman and Diu" },
  { value: "27", label: "Maharashtra", stateName: "Maharashtra" },
  { value: "29", label: "Karnataka", stateName: "Karnataka" },
  { value: "30", label: "Goa", stateName: "Goa" },
  { value: "32", label: "Kerala", stateName: "Kerala" },
  { value: "33", label: "Tamil Nadu", stateName: "Tamil Nadu" },
  { value: "34", label: "Puducherry", stateName: "Puducherry" },
  { value: "36", label: "Telangana", stateName: "Telangana" },
  { value: "37", label: "Andhra Pradesh", stateName: "Andhra Pradesh" },
  { value: "38", label: "Ladakh", stateName: "Ladakh" },
] as const;

export function indianStateByCode(code: string | undefined) {
  const trimmed = code?.trim();
  if (!trimmed) return undefined;
  return INDIAN_STATE_OPTIONS.find((row) => row.value === trimmed);
}