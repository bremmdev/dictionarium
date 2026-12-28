import { Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import mosaic from "#/assets/mosaic-bold.svg";
import { AdminMenu } from "#/components/admin/AdminMenu";
import { ResourcesMenu } from "#/components/ResourcesMenu";
import { UiLanguageSwitcher } from "#/components/ui-language/UiLanguageSwitcher";
import { logout } from "#/server/auth";

export function Header({ isAdmin }: { isAdmin: boolean }) {
	const router = useRouter();
	const [isLoggingOut, setIsLoggingOut] = useState(false);

	const handleLogout = async () => {
		if (isLoggingOut) return;
		setIsLoggingOut(true);

		try {
			await logout();
			// Leave any admin page before the guard notices the session is gone, then
			// invalidate: the root loader is what this button reads, and it is cached
			// until something tells the router the session changed.
			await router.navigate({ to: "/", search: {} });
			await router.invalidate();
		} finally {
			// A failed logout must leave the button pressable, not spinning for good.
			setIsLoggingOut(false);
		}
	};

	return (
		<header className="bg-parchment-50 font-display">
			<nav
				aria-label="Main"
				data-admin={isAdmin || undefined}
				className="border-parchment-200 border-b uppercase max-w-page-width mx-auto w-full px-4 sm:px-8"
			>
				<div className="flex h-14 w-full items-center logo">
					<Link
						to="/"
						search={{}}
						lang="la"
						className="text-lg max-sm:text-base font-bold tracking-wide flex items-center gap-2 focus-ring"
					>
						<img src={mosaic} alt="" aria-hidden="true" className="h-8 w-8" />
						<span className="text-ink-900">Dictionarium</span>{" "}
						<span className="text-gold-600 max-sm:hidden">Latinum</span>
					</Link>
				</div>
				{isAdmin && (
					<AdminMenu onLogout={handleLogout} isLoggingOut={isLoggingOut} />
				)}
				<ResourcesMenu />
				<UiLanguageSwitcher />
			</nav>
		</header>
	);
}
