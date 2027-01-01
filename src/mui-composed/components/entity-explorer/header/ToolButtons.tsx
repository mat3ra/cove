import React from "react";

import Dropdown from "../../../../mui/components/dropdown";
import type { ActionItem } from "../actions/GridActionsContext";
import { ToolButton } from "../common/ToolButton";
import { ToolIcon } from "../common/ToolIcon";
import type { ExplorerTool } from "../types";

export interface ToolItem extends ActionItem, Pick<ExplorerTool, "menu" | "variant"> {}

/** A button per tool; the tools of a menu are a dropdown in the place of the first of them. */
export function ToolButtons({ tools }: { tools: ToolItem[] }) {
    return tools.map((tool, index) => {
        const { id, menu, variant } = tool;

        if (!menu) {
            return <ToolButton key={id} item={tool} variant={variant} />;
        }

        const isFirstOfMenu = tools.findIndex((item) => item.menu?.id === menu.id) === index;

        return isFirstOfMenu ? (
            <Dropdown
                key={menu.id}
                id={menu.id}
                buttonContent={menu.label}
                actions={tools.filter((item) => item.menu?.id === menu.id).map(toMenuItem)}
            />
        ) : null;
    });
}

function toMenuItem({ id, label, icon, isRunning, run }: ToolItem) {
    return {
        id: `toolname-${id}`,
        key: id,
        content: label,
        disabled: isRunning,
        icon: <ToolIcon icon={icon} isRunning={isRunning} />,
        onClick: () => run(),
    };
}
