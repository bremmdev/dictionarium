import { useId } from "react";
import type { UiLanguage } from "#/utils/ui-language";
import { useUiLanguage } from "./UiLanguage";

const OPTIONS: Array<{ value: UiLanguage; short: string; name: string }> = [
	{ value: "en", short: "EN", name: "English" },
	{ value: "la", short: "LA", name: "Latin" },
];

export function UiLanguageSwitcher() {
	const { language, choose } = useUiLanguage();
	const name = useId();

	return (
		<fieldset className="ui-language rounded-full border border-parchment-300 p-0.5">
			<legend className="sr-only">Interface language</legend>
			<div className="flex">
				{OPTIONS.map((option) => (
					<label
						key={option.value}
						className="ui-language-option relative cursor-pointer rounded-full px-2.5 py-1 font-semibold text-gold-600 text-sm tracking-wide hover:text-accent has-[:checked]:bg-accent has-[:checked]:text-parchment-50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent has-[:focus-visible]:outline-offset-2"
					>
						<input
							type="radio"
							className="sr-only"
							name={name}
							value={option.value}
							checked={language === option.value}
							onChange={() => choose(option.value)}
						/>
						{option.short}
						<span className="sr-only">{` (${option.name})`}</span>
					</label>
				))}
			</div>
		</fieldset>
	);
}
