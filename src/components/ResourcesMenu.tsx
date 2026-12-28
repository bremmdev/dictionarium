import { Link } from "@tanstack/react-router";
import { LayoutGrid, type LucideIcon } from "lucide-react";
import { Fragment, useId } from "react";
import {
	HeaderMenu,
	MENU_ITEM,
	MenuIcon,
	type MenuItemProps,
} from "#/components/HeaderMenu";
import {
	RESOURCE_GROUPS,
	type Resource,
	type ResourceGroup,
} from "#/components/resources";
import { UiLabel, type UiLabelProps } from "#/components/ui-language/UiLabel";

type ResourceItemProps = {
	to: Resource["to"] | NonNullable<ResourceGroup["hub"]>["to"];
	label: UiLabelProps;
	description: string;
	Icon: LucideIcon;
	// A hub is a parent path, so it would light up on every page under it.
	exact?: boolean;
	item: MenuItemProps;
};

const GROUP_LABEL =
	"font-semibold text-ink-700 text-label uppercase tracking-wider";

function ResourceItem({
	to,
	label,
	description,
	Icon,
	exact,
	item,
}: ResourceItemProps) {
	return (
		<li>
			<Link
				to={to}
				activeOptions={{ exact }}
				activeProps={{ "aria-current": "page" }}
				className={MENU_ITEM}
				{...item}
			>
				<MenuIcon Icon={Icon} />
				<span>
					<span className="block font-semibold text-accent leading-snug">
						<UiLabel {...label} />
					</span>
					<span className="block text-ink-700 text-sm italic leading-snug">
						{description}
					</span>
				</span>
			</Link>
		</li>
	);
}

export function ResourcesMenu() {
	const groupId = useId();

	return (
		<HeaderMenu
			label={<UiLabel la="Subsidia" en="Resources" />}
			className="resources"
			panelClassName="end-0 w-80"
		>
			{(item) => (
				<>
					{RESOURCE_GROUPS.map((group, i) => (
						<Fragment key={group.label.en}>
							{i > 0 && (
								<div className="mx-3 my-2 border-parchment-200 border-t" />
							)}
							<span
								id={`${groupId}-${i}`}
								className={`${GROUP_LABEL} block px-3 pt-1 pb-1.5`}
							>
								<UiLabel {...group.label} />
							</span>
							<ul aria-labelledby={`${groupId}-${i}`} className="space-y-1">
								{group.resources
									.filter((resource) => resource.featured)
									.map((resource) => (
										<ResourceItem key={resource.to} {...resource} item={item} />
									))}
								{group.hub && (
									<ResourceItem
										to={group.hub.to}
										label={group.hub.label}
										description={`${group.resources.length} ${group.hub.noun}, including ones not shown here`}
										Icon={LayoutGrid}
										exact
										item={item}
									/>
								)}
							</ul>
						</Fragment>
					))}
				</>
			)}
		</HeaderMenu>
	);
}
