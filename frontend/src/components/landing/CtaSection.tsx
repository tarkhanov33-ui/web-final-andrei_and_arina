// Server Component — static Hebrew call-to-action block.
export function CtaSection() {
  return (
    <section id="buy-device" className="border-t border-white/10 bg-surface px-6 py-20">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="font-display text-3xl font-semibold md:text-4xl">
          כל צומת מחזק את הרשת
        </h2>
        <p className="mt-4 text-mist/70">
          מודול LoRa אחד בתדר 433MHz מספיק כדי להצטרף למארג — גם אם אינכם נושאים דפיברילטור
          בעצמכם, המכשיר שלכם מסייע להעביר אותות מצוקה ברחבי האזור.
        </p>
        <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <a
            href="/register"
            className="rounded-lg bg-alert px-8 py-3 font-display font-semibold text-white transition hover:bg-alert/90"
          >
            רכשו מכשיר LoRa 433MHz
          </a>
          <a
            href="/register"
            className="rounded-lg border border-white/20 px-8 py-3 font-display font-semibold text-mist transition hover:border-signal hover:text-signal"
          >
            כבר יש לי — לרישום
          </a>
        </div>
      </div>
    </section>
  );
}
