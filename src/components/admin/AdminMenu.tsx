import { Link } from "@tanstack/react-router";
import {
	ChartNoAxesColumn,
	HeartPulse,
	LogOut,
	type LucideIcon,
	Plus,
} from "lucide-react";
import { HeaderMenu, MENU_ITEM, MenuIcon } from "#/components/HeaderMenu";
import { UiLabel, type UiLabelProps } from "#/components/ui-language/UiLabel";

type AdminPage = UiLabelProps & {
	to: "/admin" | "/admin/stats" | "/admin/health";
	Icon: LucideIcon;
};

const PAGES: Array<AdminPage> = [
	{ to: "/admin", la: "Scrībe", en: "Add word", Icon: Plus },
	{
		to: "/admin/stats",
		la: "Ratiōnēs",
		en: "Stats",
		Icon: ChartNoAxesColumn,
	},
	{ to: "/admin/health", la: "Valētūdō", en: "Health", Icon: HeartPulse },
];

const LABEL = "font-semibold text-accent leading-snug";

export function AdminMenu({
	onLogout,
	isLoggingOut,
}: {
	onLogout: () => void;
	isLoggingOut: boolean;
}) {
	return (
		<HeaderMenu
			label="Admin"
			className="admin"
			panelClassName="start-0 w-56"
			isLoading={isLoggingOut}
		>
			{(item) => (
				<>
					<ul className="space-y-1">
						{PAGES.map(({ to, Icon, ...label }) => (
							<li key={to}>
								<Link
									to={to}
									// /admin is the others' parent, and carries ?id and ?desk.
									activeOptions={{ exact: true, includeSearch: false }}
									activeProps={{ "aria-current": "page" }}
									className={MENU_ITEM}
									{...item}
								>
									<MenuIcon Icon={Icon} />
									<span className={LABEL}>
										<UiLabel {...label} />
									</span>
								</Link>
							</li>
						))}
					</ul>
					<div className="mx-3 my-2 border-parchment-200 border-t" />
					<button
						type="button"
						className={MENU_ITEM}
						{...item}
						onClick={() => {
							item.onClick();
							onLogout();
						}}
					>
						<MenuIcon Icon={LogOut} />
						<span className={LABEL}>
							<UiLabel la="Exī" en="Log out" />
						</span>
					</button>
				</>
			)}
		</HeaderMenu>
	);
}
