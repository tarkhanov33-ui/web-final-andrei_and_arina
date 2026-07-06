// Default Hebrew marketing copy. Used to seed the DB and as a fallback when a
// key hasn't been overridden by the admin yet. Keeping defaults here (not only
// in the seed) means the public site always has sensible text even on a fresh
// database that was never seeded.
export const DEFAULT_CONTENT: Record<string, string> = {
  callToParticipate_title: "קול קורא: הצטרפו למיזם",
  callToParticipate_body:
    "כל מכשיר LoRa שמצטרף מחזק את הרשת. בין אם אתם רוכבי אופניים, מטיילים, מדריכים או תושבי אזורי טבע — המכשיר שלכם יכול להעביר אות מצוקה ולהציל חיים. פרו בונו, 50$ להצלת חיים.",
  buy_title: "רכישת מכשיר LoRa 433MHz",
  buy_body:
    "מכשיר LoRa בתדר החופשי 433MHz (ברישיון משרד התקשורת, ללא דמי מנוי) מספיק כדי להצטרף למארג. בעלי דפיברילטור יצמידו את המכשיר לדפיברילטור כדי לשדר מיקום באופן שוטף.",
  maintenance_title: "אחזקה ותקינות",
  maintenance_body:
    "המכשיר משדר \"ציוץ\" יומי עם מצב הסוללה והמיקום. אם הסוללה יורדת מתחת ל-20%, המערכת שולחת התראת תחזוקה אוטומטית לבעל המכשיר.",
  registration_title: "רישום למערכת",
  registration_body:
    "הרישום פשוט ומהיר, ללא צורך בסיסמה. זכאים להירשם: בעל דפיברילטור נייד (עם או בלי LoRa) וכן נושא LoRa בלבד המעוניין לחזק את הרשת.",
};
