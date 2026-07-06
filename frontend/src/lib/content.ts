// Site marketing copy (spec req #12). These Hebrew defaults mirror the backend
// defaults so the page always renders sensible text — even if the backend is
// unreachable during server-side rendering.
export const DEFAULT_CONTENT: Record<string, string> = {
  callToParticipate_title: "קול קורא: הצטרפו למיזם",
  callToParticipate_body:
    "כל מכשיר LoRa שמצטרף מחזק את הרשת. בין אם אתם רוכבי אופניים, מטיילים, מדריכים או תושבי אזורי טבע — המכשיר שלכם יכול להעביר אות מצוקה ולהציל חיים. פרו בונו, 50$ להצלת חיים.",
  buy_title: "רכישת מכשיר LoRa 433MHz",
  buy_body:
    "מכשיר LoRa בתדר החופשי 433MHz (ברישיון משרד התקשורת, ללא דמי מנוי) מספיק כדי להצטרף למארג. בעלי דפיברילטור יצמידו את המכשיר לדפיברילטור כדי לשדר מיקום באופן שוטף.",
  maintenance_title: "אחזקה ותקינות",
  maintenance_body:
    "המכשיר משדר ציוץ יומי עם מצב הסוללה והמיקום. אם הסוללה יורדת מתחת ל-20%, המערכת שולחת התראת תחזוקה אוטומטית לבעל המכשיר.",
  registration_title: "רישום למערכת",
  registration_body:
    "הרישום פשוט ומהיר, ללא צורך בסיסמה. זכאים להירשם: בעל דפיברילטור נייד (עם או בלי LoRa) וכן נושא LoRa בלבד המעוניין לחזק את הרשת.",
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// Server-side fetch of live content, overlaid on defaults. On any failure
// (backend down during SSR) it returns the defaults so the page never breaks.
export async function fetchSiteContent(): Promise<Record<string, string>> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/content`, { cache: "no-store" });
    if (!res.ok) throw new Error("content fetch failed");
    const data = await res.json();
    return { ...DEFAULT_CONTENT, ...(data.content ?? {}) };
  } catch {
    return DEFAULT_CONTENT;
  }
}
