import { AnyLabel, type Label } from "#/components/ui-language/UiLabel";

/** A jump list for a page that is several long sections deep. */
export type Section = {
	id: string;
	/** A label with a Latin side follows the UI language; an element marks its own Latin. */
	label: Label | React.ReactElement;
	/** English for a label that names Latin words (sum), Latin in either language. */
	gloss?: string;
};

export function SectionNav({ sections }: { sections: Section[] }) {
	return (
		// Two navigation landmarks now sit on this page, so this one is named —
		// "On this page" is what it is, and it tells a screen reader user which
		// of the two they have landed in.
		<nav
			aria-label="On this page"
			className="border-parchment-200 border-b bg-parchment-50 font-display"
		>
			<ul className="mx-auto flex max-w-page-width flex-wrap items-center justify-center gap-x-8 gap-y-2 px-4 sm:px-8 py-4 text-base uppercase">
				{sections.map(({ id, label, gloss }) => (
					<li key={id}>
						<a
							href={`#${id}`}
							className="nav-link focus-ring"
							lang={gloss && typeof label === "string" ? "la" : undefined}
						>
							<AnyLabel label={label} />
							{gloss && (
								<span className="sr-only" lang="en">
									{` (${gloss})`}
								</span>
							)}
						</a>
					</li>
				))}
			</ul>
		</nav>
	);
}
