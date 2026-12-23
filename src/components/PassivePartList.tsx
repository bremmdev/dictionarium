import { PersonLabel } from "#/components/conjugations/Labels";
import type { PassiveParts } from "#/utils/inflection/passive";

const LABEL =
	"font-semibold text-gold-600 text-label uppercase tracking-[0.18em]";

/** The passive under the principal parts: dūcor, dūcī, ductus sum, or why there is none. */
export function PassivePartList({
	lemma,
	passive,
}: {
	lemma: string;
	passive: PassiveParts | null;
}) {
	if (!passive) {
		return null;
	}

	if (passive.use === "none" || passive.use === "deponent") {
		// The principal parts' grid, so the box is one part wide.
		return (
			<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
				<div className="rounded-lg border border-parchment-300 border-dashed px-4 py-3 text-ink-700">
					<h3 className={LABEL}>Passive</h3>
					<p className="mt-1">
						{passive.use === "none"
							? "Not used in the passive."
							: "None: a deponent's passive forms are active in meaning."}
					</p>
				</div>
			</div>
		);
	}

	const impersonal = passive.use === "impersonal";
	const parts = [
		{
			id: "present",
			label: impersonal ? (
				<>
					present, <PersonLabel person="3sg" /> only
				</>
			) : (
				"present"
			),
			form: passive.present,
		},
		{ id: "infinitive", label: "infinitive", form: passive.infinitive },
		{ id: "perfect", label: "perfect", form: passive.perfect },
	].filter((part) => part.form !== null);

	return (
		<div>
			<h3 className={LABEL}>
				Passive{impersonal && <> &middot; impersonal</>}
			</h3>
			<ol className="mt-2 grid gap-3 sm:grid-cols-3">
				{parts.map((part) => (
					<li
						key={part.id}
						className="rounded-lg border border-parchment-200 bg-parchment-100 px-4 py-3"
					>
						<p className={LABEL}>{part.label}</p>
						<p className="mt-1 text-ink-900 text-xl italic" lang="la">
							{part.form}
						</p>
					</li>
				))}
			</ol>
			{impersonal && (
				<p className="mt-2 text-ink-700 text-sm">
					With no subject: there is no direct object to become one, so never{" "}
					<i lang="la">{lemma.replace(/ō$/, "or")}</i>.
				</p>
			)}
			{passive.from && (
				<p className="mt-2 text-ink-700 text-sm">
					The present, imperfect and future passive come from{" "}
					<i lang="la">{passive.from}</i>.
				</p>
			)}
		</div>
	);
}
