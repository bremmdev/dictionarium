const COLS = 16;
const ROWS = 9;
const COLOURS = [
	"var(--color-parchment-100)",
	"var(--color-parchment-200)",
	"var(--color-gold-400)",
	"var(--color-parchment-100)",
	"var(--color-terracotta-700)",
	"var(--color-gold-300)",
	"var(--color-parchment-300)",
	"var(--color-terracotta-500)",
];

const TILES = Array.from({ length: COLS * ROWS }, (_, i) => {
	const col = i % COLS;
	const row = Math.floor(i / COLS);
	return {
		key: i,
		style: {
			// How far along the diagonal the tile lies, 0 to 1.
			"--at": ((col + 0.5) / COLS + (row + 0.5) / ROWS) / 2,
			backgroundColor: COLOURS[(col * 5 + row * 3 + ((col * row) % 7)) % 8],
		} as React.CSSProperties,
	};
});

/** The tiles that cross the page when the UI language changes. Moved by styles.css. */
export function LanguageMosaic() {
	return (
		<div aria-hidden="true" className="language-mosaic">
			{TILES.map(({ key, style }) => (
				<i key={key} style={style} />
			))}
		</div>
	);
}
