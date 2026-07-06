// ============================================================================
// SERVER COMPONENT (no 'use client') — static Hebrew markup + CSS animation.
// The radiating "ping" rings are pure CSS @keyframes so this ships zero
// client-side JS. RTL is inherited from <html dir="rtl">.
// ============================================================================
export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-white/10 px-6 py-24 md:py-32">
      {/* Signature element: concentric "LoRa ping" rings. On an RTL page we
          anchor it to the LEFT so it doesn't collide with the text on the right. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/2 hidden -translate-y-1/2 md:block"
      >
        <div className="relative h-96 w-96">
          <span className="absolute inset-0 rounded-full border border-signal/30" />
          <span className="absolute inset-8 rounded-full border border-signal/40 animate-[ping_3s_ease-out_infinite]" />
          <span className="absolute inset-16 rounded-full border border-signal/50 animate-[ping_3s_ease-out_infinite_1s]" />
          <span className="absolute inset-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal" />
        </div>
      </div>

      <div className="relative mx-auto max-w-3xl">
        <p className="font-mono text-sm uppercase tracking-widest text-signal">
          רשת מארג לחירום רפואי
        </p>
        <h1 className="mt-4 font-display text-4xl font-semibold leading-tight md:text-6xl">
          רשת רדיו שמאתרת
          <br />
          את הדפיברילטור הקרוב
          <br />
          <span className="text-alert">גם ללא קליטה סלולרית.</span>
        </h1>
        {/* Spec req #4: three lines explaining what LoRa/Meshtastic is, in
            language a non-technical visitor understands. */}
        <div className="mt-8 max-w-xl space-y-2 font-body text-lg text-mist/80">
          <p>LoRa הוא פרוטוקול רדיו לטווח ארוך שעובד בלי אנטנות סלולריות ובלי WiFi.</p>
          <p>Meshtastic הופך מכשירים רגילים לרשת מארג (mesh) שמעבירה הודעות מצומת לצומת.</p>
          <p>יחד הם מאפשרים לדפיברילטור &quot;לקרוא לעזרה&quot; ממקומות שאליהם טלפון לא מגיע.</p>
        </div>
        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <a
            href="#buy-device"
            className="rounded-lg bg-alert px-6 py-3 text-center font-display font-semibold text-white transition hover:bg-alert/90"
          >
            רכשו מכשיר LoRa 433MHz
          </a>
          <a
            href="/register"
            className="rounded-lg border border-white/20 px-6 py-3 text-center font-display font-semibold text-mist transition hover:border-signal hover:text-signal"
          >
            הצטרפו כמתנדבים
          </a>
        </div>
      </div>
    </section>
  );
}
