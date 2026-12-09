import { Heading } from "#/components/Heading";

type GrammarSectionProps = {
	/** The anchor; the h2 gets `${id}-heading`. */
	id: string;
	title: React.ReactNode;
	/** "la" when the whole title is Latin. */
	lang?: "la";
	/** A centred line kept close under the title. */
	intro?: React.ReactNode;
	/** Loose for sections made of whole paradigms. */
	spacing?: "normal" | "loose";
	children: React.ReactNode;
};

/**
 * A section of a grammar page. Every direct child sits in the reading column;
 * give it max-w-wide for a table that would wrap there, or max-w-none for a
 * grid of tables.
 */
export function GrammarSection({
	id,
	title,
	lang,
	intro,
	spacing = "normal",
	children,
}: GrammarSectionProps) {
	const heading = (
		<Heading
			id={`${id}-heading`}
			variant="h2"
			className="mx-auto text-center uppercase tracking-wide"
			lang={lang}
		>
			{title}
		</Heading>
	);

	return (
		<section
			id={id}
			aria-labelledby={`${id}-heading`}
			className={`grammar-section mx-auto max-w-page-width scroll-mt-8 px-4 sm:px-8 ${
				spacing === "loose" ? "space-y-12" : "space-y-8"
			}`}
		>
			{intro ? (
				<div className="space-y-6">
					{heading}
					<p className="text-center">{intro}</p>
				</div>
			) : (
				heading
			)}
			{children}
		</section>
	);
}
