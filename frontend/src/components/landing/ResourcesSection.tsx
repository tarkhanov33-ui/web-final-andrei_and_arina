// Server Component — external resources (spec req #13 + #14).
//   #13: link to Magen David Adom's fixed-defibrillator registry/map.
//   #14: at least three purchase sites for 433MHz LoRa devices, with the
//        433MHz frequency emphasized.
const PURCHASE_LINKS = [
  {
    name: "LILYGO — T-Beam (החנות הרשמית)",
    note: "מכשיר Meshtastic עם GPS, גרסת 433MHz",
    href: "https://lilygo.cc/products/t-beam",
  },
  {
    name: "Rokland — Meshtastic Hardware",
    note: "מפיץ LILYGO / RAK, דגמי 433MHz",
    href: "https://store.rokland.com/pages/meshtastic-hardware-rak-lilygo",
  },
  {
    name: "AliExpress — LILYGO T-Beam",
    note: "בחרו במפורש בתדר 433MHz בעת ההזמנה",
    href: "https://www.aliexpress.com/item/4001178678568.html",
  },
];

export function ResourcesSection() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-16">
      <div className="grid gap-6 md:grid-cols-2">
        {/* MDA fixed-defibrillator map (spec req #13) */}
        <div className="rounded-xl border border-white/10 bg-surface p-6">
          <h3 className="font-display text-xl font-semibold">מפת הדפיברילטורים של מד״א</h3>
          <p className="mt-2 text-sm text-mist/70">
            המיזם משלים את מאגר הדפיברילטורים הנייחים של מד״א. לאיתור מכשירים נייחים רשומים:
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <a
              href="https://www.mdais.org/about/mdefi"
              target="_blank"
              rel="noopener noreferrer"
              className="text-signal hover:underline"
            >
              מאגר הדפיברילטורים הלאומי — מד״א ↗
            </a>
            <a
              href="https://www.govmap.gov.il/?lay=10"
              target="_blank"
              rel="noopener noreferrer"
              className="text-signal hover:underline"
            >
              שכבת מיקומי דפיברילטורים — govmap ↗
            </a>
          </div>
        </div>

        {/* 433MHz purchase links (spec req #14) */}
        <div className="rounded-xl border border-alert/30 bg-surface p-6">
          <h3 className="font-display text-xl font-semibold">
            רכישת מכשיר LoRa — <span className="text-alert">תדר 433MHz בלבד</span>
          </h3>
          <p className="mt-2 text-sm text-mist/70">
            הקפידו לבחור בתדר <span className="font-mono text-alert">433MHz</span> (החופשי בישראל):
          </p>
          <ul className="mt-4 space-y-3">
            {PURCHASE_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-mist hover:text-signal"
                >
                  {link.name} ↗
                </a>
                <p className="text-xs text-mist/50">{link.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
