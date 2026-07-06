// Server Component — static Hebrew content + an inline SVG flow diagram.
// Spec req #4: the diagram shows a distress call reaching the server via TWO
// paths — LoRa+Meshtastic carrying a GPS point, OR an SMS carrying the phone
// owner, their location and phone number — then out to the volunteer app.
const STEPS = [
  {
    label: "01 — אות מצוקה",
    title: "יחידת דפיברילטור משדרת SOS",
    body: "הדפיברילטור הקרוב מבוסס ה-LoRa משדר את מיקום ה-GPS ומצב הסוללה שלו דרך המארג — ללא צורך ברשת סלולרית.",
  },
  {
    label: "02 — העברה במארג",
    title: "האות מדלג לאורך רשת ה-LoRa",
    body: "צמתי Meshtastic סמוכים מעבירים את החבילה אל שער (Gateway), ומרחיבים את הטווח הרבה מעבר לטווח הרדיו של מכשיר בודד.",
  },
  {
    label: "03 — ניוד מתנדב",
    title: "המתנדב הפנוי והקרוב ביותר מקבל התראה",
    body: "מנוע הניוד מדרג מתנדבים לפי קרבה, מצב סוללה וזמן שידור אחרון, ומנתב את הקרוב ביותר לזירה.",
  },
];

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-24">
      <h2 className="font-display text-3xl font-semibold md:text-4xl">כיצד הרשת מגיבה</h2>
      <p className="mt-3 max-w-2xl text-mist/70">
        שלושה שלבים, מרגע האירוע ועד הגעת מתנדב לזירה.
      </p>

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {STEPS.map((step) => (
          <div key={step.label} className="rounded-xl border border-white/10 bg-surface p-6">
            <p className="font-mono text-xs uppercase tracking-widest text-signal">{step.label}</p>
            <h3 className="mt-3 font-display text-xl font-semibold">{step.title}</h3>
            <p className="mt-2 text-sm text-mist/70">{step.body}</p>
          </div>
        ))}
      </div>

      {/* --- Architecture / flow diagram (spec req #4) --- */}
      <div className="mt-10 rounded-xl border border-white/10 bg-surface p-6">
        <p className="mb-4 font-mono text-xs uppercase tracking-widest text-signal">
          תרשים זרימה — משני ערוצים אל השרת ואל המתנדב
        </p>
        <FlowDiagram />
      </div>
    </section>
  );
}

// Pure SVG, no JS. Text is Hebrew; the flow reads right-to-left to match the
// RTL page (incident on the right, volunteer app on the left).
function FlowDiagram() {
  return (
    <svg
      viewBox="0 0 820 300"
      className="h-auto w-full"
      role="img"
      aria-label="אירוע מצוקה עובר בשני ערוצים - LoRa עם GPS או SMS עם מיקום - אל השרת ואל אפליקציית המתנדב"
    >
      <defs>
        <marker id="arrow" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto" markerUnits="strokeWidth">
          <path d="M0,0 L7,3 L0,6 Z" fill="#14B8A6" />
        </marker>
        <marker id="arrowAlert" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto" markerUnits="strokeWidth">
          <path d="M0,0 L7,3 L0,6 Z" fill="#FF4405" />
        </marker>
      </defs>

      {/* Incident (rightmost — RTL start) */}
      <rect x="640" y="115" width="160" height="70" rx="10" fill="#0B1220" stroke="#FF4405" />
      <text x="720" y="145" textAnchor="middle" fill="#E7EDF5" fontSize="16" fontWeight="600">אירוע לבבי</text>
      <text x="720" y="167" textAnchor="middle" fill="#94A3B8" fontSize="12">עובר אורח מזעיק עזרה</text>

      {/* Channel 1: LoRa + Meshtastic + GPS */}
      <rect x="380" y="40" width="230" height="70" rx="10" fill="#0B1220" stroke="#14B8A6" />
      <text x="495" y="68" textAnchor="middle" fill="#E7EDF5" fontSize="14" fontWeight="600">ערוץ LoRa + Meshtastic</text>
      <text x="495" y="90" textAnchor="middle" fill="#94A3B8" fontSize="12">חבילה עם נקודת GPS</text>

      {/* Channel 2: SMS with owner + location + number */}
      <rect x="380" y="190" width="230" height="70" rx="10" fill="#0B1220" stroke="#14B8A6" />
      <text x="495" y="218" textAnchor="middle" fill="#E7EDF5" fontSize="14" fontWeight="600">ערוץ SMS סלולרי</text>
      <text x="495" y="240" textAnchor="middle" fill="#94A3B8" fontSize="12">בעל הטלפון + מיקום + מספר</text>

      {/* Server */}
      <rect x="170" y="115" width="160" height="70" rx="10" fill="#1E293B" stroke="#14B8A6" />
      <text x="250" y="145" textAnchor="middle" fill="#E7EDF5" fontSize="15" fontWeight="600">שרת</text>
      <text x="250" y="167" textAnchor="middle" fill="#94A3B8" fontSize="12">Geo-fencing ודירוג</text>

      {/* Volunteer app (leftmost) */}
      <rect x="10" y="115" width="130" height="70" rx="10" fill="#0B1220" stroke="#FF4405" />
      <text x="75" y="145" textAnchor="middle" fill="#E7EDF5" fontSize="14" fontWeight="600">אפליקציית</text>
      <text x="75" y="165" textAnchor="middle" fill="#E7EDF5" fontSize="14" fontWeight="600">המתנדב</text>

      {/* Arrows: incident -> two channels */}
      <path d="M640,140 C605,118 585,95 612,80" fill="none" stroke="#14B8A6" strokeWidth="2" markerEnd="url(#arrow)" />
      <path d="M640,160 C605,182 585,205 612,220" fill="none" stroke="#14B8A6" strokeWidth="2" markerEnd="url(#arrow)" />
      {/* channels -> server */}
      <path d="M380,75 C345,95 360,128 332,142" fill="none" stroke="#14B8A6" strokeWidth="2" markerEnd="url(#arrow)" />
      <path d="M380,225 C345,205 360,172 332,158" fill="none" stroke="#14B8A6" strokeWidth="2" markerEnd="url(#arrow)" />
      {/* server -> volunteer */}
      <path d="M170,150 L146,150" fill="none" stroke="#FF4405" strokeWidth="2.5" markerEnd="url(#arrowAlert)" />
    </svg>
  );
}
