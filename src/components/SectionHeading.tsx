/**
 * Magazinszerű szakaszfejléc (Monolith referencia):
 * sorszám és felirat vékony vonal felett, óriás kondenzált cím alatta.
 */
export default function SectionHeading({
  index,
  eyebrow,
  title,
}: {
  index: string;
  eyebrow: string;
  title: string;
}) {
  return (
    <div data-reveal className="mb-4 md:mb-8">
      <div className="flex items-baseline justify-between gap-4 border-t border-white/25 pt-2">
        <p className="text-[12px] font-semibold uppercase tracking-[0.32em] text-neutral-400">
          {eyebrow}
        </p>
        <p className="font-display text-lg leading-none tracking-[0.2em] text-neutral-500">
          {index}
        </p>
      </div>
      <h2 className="mt-6 font-display text-[clamp(58px,17vw,132px)] leading-[0.98] tracking-[0.015em] text-white md:mt-8">
        {title}
      </h2>
    </div>
  );
}
