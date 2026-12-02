/** Holds a settings tab's place until its screen is built (see references/profile/plan.md). */
export function SectionComingSoon({ title }: { title: string }) {
  return (
    <section className="rounded-lg border border-border bg-background p-6">
      <h2 className="text-title font-bold text-heading">{title}</h2>
      <p className="mt-1 text-body text-muted">This section is coming soon.</p>
    </section>
  );
}
