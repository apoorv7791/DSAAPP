export const SUPPORTED_LANGUAGES = [
    { code: 'en', label: 'English', native: 'English', flag: '🇬🇧', rtl: false, googleCode: 'en' },
    { code: 'hi', label: 'Hindi', native: 'हिन्दी', flag: '🇮🇳', rtl: false, googleCode: 'hi' },
    { code: 'ar', label: 'Arabic', native: 'العربية', flag: '🇸🇦', rtl: true, googleCode: 'ar' },
] as const;

export type Language = typeof SUPPORTED_LANGUAGES[number]['code'];