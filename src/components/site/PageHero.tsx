import { BrandButton } from "./BrandButton";

export function PageHero({
  eyebrow,
  title,
  subtitle,
  gradientWords,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  gradientWords?: string;
}) {
  const renderTitle = () => {
    if (!gradientWords) return title;
    const parts = title.split(gradientWords);
    return (
      <>
        {parts[0]}
        <span className="">{gradientWords}</span>
        {parts[1]}
      </>
    );
  };
  return (
    <section className="relative overflow-hidden bg-white border-b border-line">
      <div className="relative max-w-7xl mx-auto px-6 pt-24 pb-20 text-center">
        {eyebrow && (
          <div className="mb-4 text-sm font-semibold text-brand-hover">
            {eyebrow}
          </div>
        )}
        <h1 className="font-display font-semibold text-ink text-5xl md:text-6xl tracking-tight max-w-4xl mx-auto leading-[1.05]">
          {renderTitle()}
        </h1>
        {subtitle && (
          <p className="mt-6 text-lg text-body max-w-2xl mx-auto leading-relaxed">{subtitle}</p>
        )}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <BrandButton to="/request-demo" size="lg">Book a demo →</BrandButton>
          <BrandButton to="/platform/cspm" size="lg" variant="secondary">Explore platform</BrandButton>
        </div>
      </div>
    </section>
  );
}

export function StubPage({
  eyebrow,
  title,
  subtitle,
  gradientWords,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  gradientWords?: string;
}) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} subtitle={subtitle} gradientWords={gradientWords} />
      <section className="relative max-w-7xl mx-auto px-6 py-24">
        <div className="bg-white border border-line rounded-sm p-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm text-xs font-semibold uppercase tracking-widest mb-4 bg-pass-tint text-pass border border-line">
            Coming soon
          </div>
          <h2 className="font-display font-semibold text-2xl text-ink">
            Full page detail is on the way
          </h2>
          <p className="text-body mt-3 max-w-xl mx-auto">
            We're polishing this page. In the meantime, request a demo to see this
            capability live in Onam.
          </p>
          <div className="mt-6">
            <BrandButton to="/request-demo">Book a demo</BrandButton>
          </div>
        </div>
      </section>
    </>
  );
}
