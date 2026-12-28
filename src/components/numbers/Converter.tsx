import { cancelAnnouncement, useAnnounce } from "@bremmdev/m7kit";
import { ArrowLeftRight } from "lucide-react";
import { useId, useState } from "react";
import { GrammarSection } from "#/components/GrammarSection";
import { LatinWord } from "#/components/LatinWord";
import {
	type Conversion,
	type Message,
	numberToRoman,
	romanToNumber,
} from "#/utils/numerals/convert";
import { TERMS } from "#/components/ui-language/terms";
import { UiLabel } from "#/components/ui-language/UiLabel";

type Field = "number" | "numeral";

// Long enough that a number typed digit by digit is announced once.
const ANNOUNCE_DELAY = 700;

// Spaced out so a screen reader spells MCMXCIX rather than guessing at a word.
const spell = (numeral: string) => numeral.split("").join(" ");

const spoken = (message: Message) =>
	message
		.map((run) => (typeof run === "string" ? run : spell(run.numeral)))
		.join("");

export function Converter() {
	const [number, setNumber] = useState("");
	const [numeral, setNumeral] = useState("");
	const [error, setError] = useState<{
		field: Field;
		message: Message;
	} | null>(null);
	const announce = useAnnounce();
	const announcementId = useId();
	const ids = { number: useId(), numeral: useId() };
	const hintId = useId();

	const convert = (field: Field, raw: string) => {
		const setOwn = field === "number" ? setNumber : setNumeral;
		const setOther = field === "number" ? setNumeral : setNumber;
		setOwn(field === "numeral" ? raw.toUpperCase() : raw);

		if (raw.trim() === "") {
			setOther("");
			setError(null);
			cancelAnnouncement(announcementId);
			return;
		}

		const result: Conversion =
			field === "number" ? numberToRoman(raw) : romanToNumber(raw);
		if (result.ok) {
			setOther(result.value);
			setError(null);
			announce(
				field === "number"
					? `Roman numeral: ${spell(result.value)}.`
					: `Number: ${result.value}.`,
				{ id: announcementId, delay: ANNOUNCE_DELAY },
			);
		} else {
			setOther("");
			setError({ field, message: result.error });
			announce(spoken(result.error), {
				id: announcementId,
				delay: ANNOUNCE_DELAY,
			});
		}
	};

	const fieldProps = (field: Field) => {
		const hasError = error?.field === field;
		return {
			id: ids[field],
			autoComplete: "off",
			spellCheck: false,
			"aria-invalid": hasError,
			// The error first, so it is heard before the hint.
			"aria-describedby": hasError ? `${ids[field]}-error ${hintId}` : hintId,
			className:
				"h-12 w-full bg-transparent font-bold text-ink-900 text-xl tracking-wide caret-accent outline-hidden",
			onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
				convert(field, e.target.value),
		};
	};

	const errorFor = (field: Field) =>
		error?.field === field && (
			<p id={`${ids[field]}-error`} className="font-semibold text-accent">
				{error.message.map((run, i) =>
					typeof run === "string" ? (
						run
					) : (
						// A message is built whole and never reordered.
						// biome-ignore lint/suspicious/noArrayIndexKey: see above
						<span key={i} lang="la">
							{run.numeral}
						</span>
					),
				)}
			</p>
		);

	return (
		<GrammarSection
			id="convert"
			title={<UiLabel la="Converte" en="Convert" gloss={null} />}
		>
			<p id={hintId} className="text-center">
				Type a number from 1 to 3999 or a Roman numeral, and the other one fills
				in. Older spellings such as <LatinWord>IIII</LatinWord> and{" "}
				<LatinWord>XIIX</LatinWord> are read too.
			</p>
			<div className="grid items-start gap-6 md:grid-cols-[1fr_auto_1fr]">
				<div className="space-y-2">
					<label htmlFor={ids.number} className={LABEL}>
						<UiLabel {...TERMS.number} />
					</label>
					<div className={UNDERLINE}>
						<input
							{...fieldProps("number")}
							type="text"
							inputMode="numeric"
							value={number}
						/>
					</div>
					{errorFor("number")}
				</div>
				<ArrowLeftRight
					aria-hidden="true"
					className="mx-auto h-6 w-6 text-gold-600 max-md:rotate-90 md:mt-12"
				/>
				<div className="space-y-2">
					<label htmlFor={ids.numeral} className={LABEL}>
						<UiLabel
							la="Numerus Rōmānus"
							en="Roman numeral"
							gloss="Roman numeral"
						/>
					</label>
					<div className={UNDERLINE}>
						<input
							{...fieldProps("numeral")}
							type="text"
							lang="la"
							autoCapitalize="characters"
							autoCorrect="off"
							value={numeral}
						/>
					</div>
					{errorFor("numeral")}
				</div>
			</div>
		</GrammarSection>
	);
}

const LABEL =
	"block font-semibold text-gold-600 text-sm uppercase tracking-[0.18em]";

// The login field's rule: one accent underline that thickens on focus.
const UNDERLINE = "border-accent border-b p-2 focus-within:border-b-2";
