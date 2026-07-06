// Server Component (presentational). Renders the four admin-editable marketing
// blocks (spec req #12): call-to-participate, buy, maintenance, registration.
// Text comes from the DB via the page's server-side fetch, so admin edits show
// up on the public site.
const BLOCKS = [
  { titleKey: "callToParticipate_title", bodyKey: "callToParticipate_body" },
  { titleKey: "buy_title", bodyKey: "buy_body" },
  { titleKey: "maintenance_title", bodyKey: "maintenance_body" },
  { titleKey: "registration_title", bodyKey: "registration_body" },
];

export function MarketingSections({ content }: { content: Record<string, string> }) {
  return (
    <section className="mx-auto max-w-5xl px-6 py-20">
      <div className="grid gap-6 md:grid-cols-2">
        {BLOCKS.map((block) => (
          <div key={block.titleKey} className="rounded-xl border border-white/10 bg-surface p-6">
            <h3 className="font-display text-xl font-semibold text-signal">
              {content[block.titleKey]}
            </h3>
            <p className="mt-3 leading-relaxed text-mist/80">{content[block.bodyKey]}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
