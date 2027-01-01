import { Tooltip, TooltipContent, TooltipTrigger } from "@bremmdev/m7kit";
import { Info } from "lucide-react";
import { Heading } from "#/components/Heading";
import { useUiLanguage } from "#/components/ui-language/UiLanguage";

type BannerTitleProps = {
	/** Both titles go without their full stop; the heading adds it. */
	la: {
		title: string;
		/** The translation that opens the tooltip, in quotes. */
		meaning: string;
		info: React.ReactNode;
	};
	en: {
		title: string;
		/** Left out where there is nothing to say about the English. */
		tooltip?: { label: string; info: React.ReactNode };
	};
	/** The space above, where something precedes the title. */
	className?: string;
};

/** A banner's h1 and its tooltip, in the UI language. See vault/ui-language.md. */
export function BannerTitle({ la, en, className = "" }: BannerTitleProps) {
	const { language } = useUiLanguage();
	const isLatin = language === "la";

	return (
		<div
			className={`flex items-center justify-center gap-4 md:justify-start ${className}`}
		>
			<Heading variant="h1" lang={isLatin ? "la" : undefined}>
				{isLatin ? la.title : en.title}.
			</Heading>
			{(isLatin || en.tooltip) && (
				<Tooltip hoverDelay={200} touchBehavior="tap">
					<TooltipTrigger className="my-0 rounded-full bg-parchment-50 p-2 text-gold-600 transition-colors hover:border-accent hover:bg-parchment-100 hover:text-accent">
						<Info size={20} aria-hidden="true" />
						<span className="sr-only">
							{isLatin ? (
								<>
									What does <span lang="la">{la.title}</span> mean?
								</>
							) : (
								en.tooltip?.label
							)}
						</span>
					</TooltipTrigger>
					<TooltipContent
						placement="bottom right"
						className="z-10 w-72 p-3 text-left text-base shadow-md shadow-ink-900/10"
					>
						<p className="text-ink-700 leading-relaxed">
							{isLatin ? (
								<>
									<span className="font-semibold text-ink-900">
										{la.meaning}
									</span>{" "}
									{la.info}
								</>
							) : (
								en.tooltip?.info
							)}
						</p>
					</TooltipContent>
				</Tooltip>
			)}
		</div>
	);
}
