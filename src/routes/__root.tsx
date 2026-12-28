import { TanStackDevtools } from "@tanstack/react-devtools";
import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";

import { Header } from "#/components/Header";
import { UiLanguageProvider } from "#/components/ui-language/UiLanguage";
import appCss from "../styles.css?url";
import { getIsAdmin } from "#/server/auth";
import { getUiLanguage, saveUiLanguage } from "#/server/ui-language";
import type { UiLanguage } from "#/utils/ui-language";

export const Route = createRootRoute({
	// A loader rather than beforeLoad: beforeLoad ignores staleTime, so it would
	// spend an RPC on the session before every navigation. The session only
	// changes at login and logout, and both of those invalidate the router.
	loader: async () => {
		const [isAdmin, uiLanguage] = await Promise.all([
			getIsAdmin(),
			getUiLanguage(),
		]);
		return { isAdmin, uiLanguage };
	},
	staleTime: Number.POSITIVE_INFINITY,
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: "Dictionarium Latinum — Latin–English dictionary",
			},
		],
		links: [
			{
				rel: "stylesheet",
				href: appCss,
			},
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg",
			},
		],
	}),
	shellComponent: RootDocument,
});

const saveLanguage = (language: UiLanguage) =>
	saveUiLanguage({ data: language });

function RootDocument({ children }: { children: React.ReactNode }) {
	const data = Route.useLoaderData();

	return (
		<html lang="en">
			<head>
				<HeadContent />
			</head>
			<body className="bg-parchment-50 text-ink-900 text-lg">
				<UiLanguageProvider
					initial={data?.uiLanguage ?? "en"}
					save={saveLanguage}
				>
					<Header isAdmin={data?.isAdmin ?? false} />
					{/* Routes bring their own container so a page can open with a
				    full-bleed <Banner /> before its content narrows. */}
					<main className="font-display text-ink-700">{children}</main>
				</UiLanguageProvider>
				<TanStackDevtools
					config={{
						position: "bottom-right",
					}}
					plugins={[
						{
							name: "Tanstack Router",
							render: <TanStackRouterDevtoolsPanel />,
						},
					]}
				/>
				<Scripts />
			</body>
		</html>
	);
}
