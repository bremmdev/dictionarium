import { ChevronDown } from "lucide-react";

type AccordionProps = React.ComponentPropsWithoutRef<"div">;

/** A ruled stack of AccordionItems, like the page's other lists. */
export function Accordion({ className, ...props }: AccordionProps) {
	const classes = "divide-y divide-parchment-200 border-parchment-200 border-y";

	return (
		<div
			className={className ? `${classes} ${className}` : classes}
			{...props}
		/>
	);
}

type AccordionItemProps = Omit<
	React.ComponentPropsWithoutRef<"details">,
	"title"
> & {
	/** Phrasing content only: it sits inside <summary>. */
	title: React.ReactNode;
};

/**
 * One disclosure, built on <details> so the browser supplies the button, its
 * expanded state and the keyboard handling. Several can be open at once.
 */
export function AccordionItem({
	title,
	children,
	className,
	...props
}: AccordionItemProps) {
	return (
		<details
			className={className ? `group/item ${className}` : "group/item"}
			{...props}
		>
			<summary className="group/summary focus-ring flex cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
				{/* The descendant rule takes Latin words, which bring their own gold, along. */}
				<span className="font-semibold text-ink-900 text-lg transition-colors group-hover/summary:text-accent group-hover/summary:[&_*]:text-accent">
					{title}
				</span>
				<span
					aria-hidden="true"
					className="grid size-7 shrink-0 place-items-center rounded-full border border-parchment-300 text-accent transition-colors group-hover/summary:border-accent group-open/item:border-accent group-open/item:bg-accent group-open/item:text-parchment-50"
				>
					<ChevronDown className="size-4 transition-transform duration-150 group-open/item:rotate-180 motion-reduce:transition-none" />
				</span>
			</summary>
			<div className="space-y-3 pb-4">{children}</div>
		</details>
	);
}
