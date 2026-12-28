import { Button, useAnnounce } from "@bremmdev/m7kit";
import { Check, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Heading } from "#/components/Heading";
import { LatinWord } from "#/components/LatinWord";
import { TextLink } from "#/components/TextLink";
import { entryLink } from "#/utils/entries/links";
import {
	MOOD_LABELS,
	type Mood,
	PERSON_LABELS,
	TENSE_LABELS,
	TENSES,
	type Tense,
	VOICE_LABELS,
	VOICES,
	type Voice,
} from "./Conjugations.utils";
import { TenseLabel } from "./Labels";
import {
	type Answer,
	buildPool,
	drawQuestion,
	EMPTY_ANSWER,
	type Grade,
	grade,
	isImpossible,
	missingParts,
	PARTS,
	PRACTICE_MOODS,
	type Part,
	type PracticeVerb,
	type Question,
	type Reading,
	loadPracticeState,
	NO_SCORE,
	savePracticeState,
	type Score,
} from "./Practice.utils";
import { UiLabel, type UiLabelProps } from "#/components/ui-language/UiLabel";
import { useUiLanguage } from "#/components/ui-language/UiLanguage";
import { TERMS, upperFirst } from "#/components/ui-language/terms";

/** "pluperfect indicative active, 1st sg." — the person spelled out for a screen reader. */
const analysis = (reading: Reading, spoken = false) =>
	`${TENSE_LABELS[reading.tense].en} ${MOOD_LABELS[reading.mood].en} ${VOICE_LABELS[reading.voice].en}, ${
		spoken
			? PERSON_LABELS[reading.person].full
			: PERSON_LABELS[reading.person].short
	}`;

const labelsFor = (part: Part, value: string) =>
	part === "mood"
		? MOOD_LABELS[value as Mood]
		: part === "tense"
			? TENSE_LABELS[value as Tense]
			: VOICE_LABELS[value as Voice];

const englishFor = (part: Part, value: string) => labelsFor(part, value).en;

const joinParts = (parts: string[]) =>
	parts.length < 2
		? parts.join("")
		: `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;

function feedbackMessage(
	question: Question,
	answer: Answer,
	result: Grade,
	score: Score,
) {
	const { reading } = result;
	const wrong = PARTS.filter((part) => !result.parts[part]).map(
		(part) =>
			`${TERMS[part].en}: you chose ${englishFor(part, answer[part] ?? "")}, it is ${englishFor(part, reading[part])}.`,
	);
	return [
		result.correct ? "Right." : "Not quite.",
		...wrong,
		isImpossible(answer) ? "The subjunctive has no future tenses." : "",
		`${question.form} is ${analysis(reading, true)}, of ${reading.lemma}.`,
		...result.others.map((other) => `It can also be ${analysis(other, true)}.`),
		`Score: ${score.correct} of ${score.total}.`,
	]
		.filter(Boolean)
		.join(" ");
}

export function Practice({ verbs }: { verbs: ReadonlyArray<PracticeVerb> }) {
	const pool = useMemo(() => buildPool(verbs), [verbs]);
	// Restored or drawn after mount, so the server and the browser do not pick different forms.
	const [question, setQuestion] = useState<Question | null>(null);
	const [answer, setAnswer] = useState<Answer>(EMPTY_ANSWER);
	const [result, setResult] = useState<Grade | null>(null);
	const [missing, setMissing] = useState<Part[]>([]);
	const [score, setScore] = useState<Score>(NO_SCORE);
	const [lifted, setLifted] = useState(false);
	const promptRef = useRef<HTMLParagraphElement>(null);
	const cardRef = useRef<HTMLDivElement>(null);
	const focusPrompt = useRef(false);
	const announce = useAnnounce();
	const missingId = useId();

	// Pick up where the learner left off before following the dictionary link.
	useEffect(() => {
		const saved = loadPracticeState();
		if (!saved) {
			setQuestion(drawQuestion(pool));
			return;
		}
		setQuestion(saved.question);
		setAnswer(saved.answer);
		setResult(saved.checked ? grade(saved.question, saved.answer) : null);
		setScore(saved.score);
	}, [pool]);

	// Nothing is saved until a question is on screen, so mount cannot wipe a saved state.
	useEffect(() => {
		if (!question) return;
		savePracticeState({ question, answer, checked: result !== null, score });
	}, [question, answer, result, score]);

	useEffect(() => {
		if (question && focusPrompt.current) {
			focusPrompt.current = false;
			promptRef.current?.focus();
		}
	}, [question]);

	// Bring the feedback into view by lifting the card to the top; focus stays put.
	useEffect(() => {
		const card = cardRef.current;
		if (!result || !card) return;
		const { top, bottom } = card.getBoundingClientRect();
		if (bottom <= window.innerHeight || top <= 32) return;
		// Reserve room below first, so the page can't shrink the card back down on Next.
		if (!lifted) {
			setLifted(true);
			return;
		}
		const reduce = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		card.scrollIntoView({
			block: "start",
			behavior: reduce ? "auto" : "smooth",
		});
	}, [result, lifted]);

	const choose = <P extends Part>(part: P, value: NonNullable<Answer[P]>) => {
		// The answer is marked; changing it now would contradict the feedback.
		if (result) return;
		setAnswer((current) => ({ ...current, [part]: value }));
		setMissing((current) => current.filter((p) => p !== part));
	};

	const check = () => {
		if (!question) return;
		const gaps = missingParts(answer);
		if (gaps.length > 0) {
			setMissing(gaps);
			announce(`Choose a ${joinParts(gaps)} first.`, {
				politeness: "assertive",
			});
			return;
		}
		const graded = grade(question, answer);
		const nextScore = {
			correct: score.correct + (graded.correct ? 1 : 0),
			total: score.total + 1,
		};
		setResult(graded);
		setScore(nextScore);
		announce(feedbackMessage(question, answer, graded, nextScore));
	};

	const next = () => {
		focusPrompt.current = true;
		setQuestion(drawQuestion(pool, question?.form ?? null));
		setAnswer(EMPTY_ANSWER);
		setResult(null);
		setMissing([]);
	};

	const startOver = () => {
		setScore(NO_SCORE);
		next();
		announce("Score reset.");
	};

	if (pool.cells.length === 0) {
		return (
			<p className="mx-auto max-w-reading px-4 text-center text-lg sm:px-8">
				No Core verbs are filed yet, so there is nothing to practise.
			</p>
		);
	}

	return (
		<section
			aria-labelledby="practice-heading"
			className="mx-auto max-w-page-width space-y-4 px-4 sm:space-y-8 sm:px-8"
		>
			<Heading
				id="practice-heading"
				variant="h2"
				className="mx-auto text-center uppercase tracking-wide"
			>
				<UiLabel la="Fōrmam agnōsce" en="Parse the form" />
			</Heading>

			{/* Once lifted, a screen of room below keeps the card at the top. */}
			<div className={lifted ? "min-h-[calc(100lvh-2rem)]" : undefined}>
				<div
					ref={cardRef}
					className="mx-auto max-w-reading scroll-mt-8 space-y-4 rounded-2xl border border-parchment-200 bg-parchment-50 p-4 sm:space-y-8 sm:p-8"
				>
					<div className="flex flex-wrap items-center justify-between gap-4">
						{question ? (
							<p className="font-bold text-gold-600">
								<UiLabel
									la={`${score.correct} ex ${score.total} rēctē`}
									en={`${score.correct} of ${score.total} correct`}
								/>
							</p>
						) : (
							// Holds the button on the right until the score is known.
							<span aria-hidden="true" />
						)}
						<Button type="button" variant="secondary" onClick={startOver}>
							<UiLabel la="Dēnuō" en="Start over" />
						</Button>
					</div>

					<p
						ref={promptRef}
						tabIndex={-1}
						className="min-h-10 text-center text-4xl outline-none sm:min-h-16 focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-4 sm:text-5xl"
					>
						<span className="sr-only">Form: </span>
						{question && <LatinWord>{question.form}</LatinWord>}
					</p>

					<form
						noValidate
						className="space-y-4 sm:space-y-6"
						onSubmit={(e) => {
							e.preventDefault();
							if (result) next();
							else check();
						}}
					>
						<ChipGroup
							legend={TERMS.mood}
							name="mood"
							options={PRACTICE_MOODS}
							value={answer.mood}
							onChange={(mood) => choose("mood", mood)}
							renderLabel={(mood) => (
								<UiLabel
									la={MOOD_LABELS[mood].la}
									en={upperFirst(MOOD_LABELS[mood].en)}
								/>
							)}
						/>
						<ChipGroup
							legend={TERMS.tense}
							name="tense"
							options={TENSES}
							value={answer.tense}
							onChange={(tense) => choose("tense", tense)}
							renderLabel={(tense) => <TenseLabel tense={tense} />}
						/>
						<ChipGroup
							legend={TERMS.voice}
							name="voice"
							options={VOICES}
							value={answer.voice}
							onChange={(voice) => choose("voice", voice)}
							renderLabel={(voice) => (
								<UiLabel
									la={VOICE_LABELS[voice].la}
									en={upperFirst(VOICE_LABELS[voice].en)}
								/>
							)}
						/>

						<div className="flex flex-wrap items-center gap-4">
							<Button
								type="submit"
								variant="primary"
								aria-describedby={missing.length > 0 ? missingId : undefined}
							>
								{result ? (
									<UiLabel la="Perge" en="Next" />
								) : (
									<UiLabel la="Probā" en="Check" />
								)}
							</Button>
							{missing.length > 0 && (
								<p id={missingId} className="font-semibold text-accent">
									Choose a {joinParts(missing)} first.
								</p>
							)}
						</div>
					</form>

					{question && result && (
						<Feedback question={question} answer={answer} result={result} />
					)}
				</div>
			</div>
		</section>
	);
}

const LABEL =
	"block font-semibold text-gold-600 text-sm uppercase tracking-[0.18em]";

// The word list's filter pill.
const CHIP =
	"cursor-pointer rounded-full border border-parchment-300 bg-parchment-50 px-2 py-1 font-semibold text-gold-600 text-label uppercase tracking-[0.06em] sm:px-3 sm:tracking-[0.18em] hover:border-gold-400 has-[:checked]:border-accent has-[:checked]:bg-accent has-[:checked]:text-parchment-50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent has-[:focus-visible]:outline-offset-2";

function ChipGroup<T extends string>({
	legend,
	name,
	options,
	value,
	onChange,
	renderLabel,
}: {
	legend: UiLabelProps;
	name: string;
	options: ReadonlyArray<T>;
	value: T | null;
	onChange: (value: T) => void;
	renderLabel: (value: T) => React.ReactNode;
}) {
	return (
		<fieldset>
			<legend className={LABEL}>
				<UiLabel {...legend} />
			</legend>
			<div className="mt-1.5 flex flex-wrap gap-1.5 sm:mt-2 sm:gap-2">
				{options.map((option) => (
					<label key={option} className={CHIP}>
						<input
							type="radio"
							className="sr-only"
							name={name}
							value={option}
							checked={value === option}
							onChange={() => onChange(option)}
						/>
						{renderLabel(option)}
					</label>
				))}
			</div>
		</fieldset>
	);
}

/** The name as the choices show it; the Latin keeps its English in sight. */
function ValueLabel({ part, value }: { part: Part; value: string }) {
	const { language } = useUiLanguage();
	const { la, en } = labelsFor(part, value);
	if (language === "en") return <>{en}</>;
	return (
		<>
			<span lang="la">{la}</span> ({en})
		</>
	);
}

function Feedback({
	question,
	answer,
	result,
}: {
	question: Question;
	answer: Answer;
	result: Grade;
}) {
	const { reading } = result;
	return (
		<div className="space-y-3 border-parchment-200 border-t pt-4 sm:space-y-4 sm:pt-6">
			<p className="flex items-center gap-2 font-bold text-xl">
				{result.correct ? (
					<Check aria-hidden="true" className="h-6 w-6 text-gold-600" />
				) : (
					<X aria-hidden="true" className="h-6 w-6 text-accent" />
				)}
				{result.correct ? (
					<UiLabel la="Rēctē." en="Right." gloss="right" />
				) : (
					<UiLabel la="Nōn rēctē." en="Not quite." gloss="not quite" />
				)}
			</p>

			<ul className="space-y-1">
				{PARTS.map((part) => (
					<li key={part} className="flex items-start gap-2">
						{result.parts[part] ? (
							<Check
								aria-hidden="true"
								className="mt-1.5 h-4 w-4 shrink-0 text-gold-600"
							/>
						) : (
							<X
								aria-hidden="true"
								className="mt-1.5 h-4 w-4 shrink-0 text-accent"
							/>
						)}
						<span>
							<span className="font-semibold">
								<UiLabel {...TERMS[part]} />:
							</span>{" "}
							{result.parts[part] ? (
								<ValueLabel part={part} value={reading[part]} />
							) : (
								<>
									you chose{" "}
									<ValueLabel part={part} value={answer[part] ?? ""} />, it is{" "}
									<ValueLabel part={part} value={reading[part]} />.
								</>
							)}
						</span>
					</li>
				))}
			</ul>

			{isImpossible(answer) && <p>The subjunctive has no future tenses.</p>}

			<p>
				<LatinWord>{question.form}</LatinWord> is {analysis(reading)}, of{" "}
				<LatinWord>{reading.lemma}</LatinWord>.
				{result.others.map((other) => (
					<span
						key={`${other.mood}-${other.tense}-${other.voice}-${other.person}`}
					>
						{" "}
						It can also be {analysis(other)}.
					</span>
				))}
			</p>

			<p>
				<TextLink {...entryLink(reading)}>
					See <span lang="la">{reading.lemma}</span> in the dictionary
				</TextLink>
			</p>
		</div>
	);
}
