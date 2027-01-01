import { ArrowLeft } from "lucide-react";
import amphora from "#/assets/amphora-sketch.svg";
import gladius from "#/assets/gladius-sketch.svg";
import helmet from "#/assets/helmet-sketch.svg";
import vexillum from "#/assets/vexillum-sketch.svg";
import { Banner } from "#/components/Banner";
import { BannerTitle } from "#/components/BannerTitle";
import { TextLink } from "#/components/TextLink";

/*
 * The pages the router falls back to when a route has nothing more specific to
 * say — see src/router.tsx. They open with a banner like every other page, so
 * a wrong turn still looks like the dictionary.
 */

function HomeLink() {
	return (
		<TextLink to="/" search={{}} icon={ArrowLeft} className="mt-8">
			Back to the home page
		</TextLink>
	);
}

export function NotFoundPage() {
	return (
		<Banner
			illustrations={[{ src: amphora }, { src: vexillum }]}
			content={
				<>
					<p className="text-gold-600 text-sm font-medium uppercase tracking-[0.32em] md:text-base">
						404 · Page not found
					</p>
					<BannerTitle
						la={{
							title: "Hīc nihil est",
							meaning: "“There is nothing here.”",
							info: (
								<>
									With a long <span className="text-accent">ī</span>,{" "}
									<span lang="la">hīc</span> is the adverb <em>here</em>.
									Without it, <span lang="la">hic</span> is the pronoun{" "}
									<em>this</em>.
								</>
							),
						}}
						en={{ title: "There is nothing here" }}
						className="mt-6"
					/>
					<p className="mx-auto mt-6 text-lg leading-relaxed md:mx-0 md:text-xl max-w-[80%]">
						Looks like this page doesn't exist. Maybe the link is broken, or
						there's a typo in the address. Try searching for the word instead.
					</p>
					<HomeLink />
				</>
			}
		/>
	);
}

// The error itself is never shown: whatever it says is for the logs, not for
// someone looking up a word.
export function ErrorPage() {
	return (
		<Banner
			illustrations={[{ src: helmet }, { src: gladius }]}
			content={
				<>
					<p className="text-gold-600 text-sm font-medium uppercase tracking-[0.32em] md:text-base">
						Something went wrong
					</p>
					<BannerTitle
						la={{
							title: "Errāvimus",
							meaning: "“We have gone astray.”",
							info: (
								<>
									<span lang="la">Errāre</span> is to wander as much as to err:
									to a Roman, a mistake was a wrong turn.
								</>
							),
						}}
						en={{
							title: "We took a wrong turn",
							tooltip: {
								label: "About the word error",
								info: (
									<>
										<em>Error</em> comes from Latin{" "}
										<span lang="la">errāre</span>, to wander: to a Roman, a
										mistake was a wrong turn.
									</>
								),
							},
						}}
						className="mt-6"
					/>
					<p className="mx-auto mt-6 text-lg leading-relaxed md:mx-0 md:text-xl max-w-[80%]">
						Something broke on our end. Give it a moment and try reloading the
						page, or head back home and start over.
					</p>
					<HomeLink />
				</>
			}
		/>
	);
}
