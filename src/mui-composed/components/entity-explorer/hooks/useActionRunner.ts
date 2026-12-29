import { useState } from "react";

import type { ActionItem } from "../actions/GridActionsContext";
import type { ExplorerAction } from "../types";

type Runnable = Pick<ExplorerAction, "id" | "label" | "icon">;

/** Makes items for buttons and menus. Until an action ends, its button shows a loader. */
export function useActionRunner(onError: (error: unknown, message: string) => void) {
    const [runningIds, setRunningIds] = useState<string[]>([]);

    const run = async ({ id, label }: Runnable, action: () => void | Promise<void>) => {
        setRunningIds((ids) => [...ids, id]);

        try {
            await action();
        } catch (error) {
            onError(error, `Failed: ${label}`);
        } finally {
            setRunningIds((ids) => ids.filter((runningId) => runningId !== id));
        }
    };

    const toItem = (runnable: Runnable, action: () => void | Promise<void>): ActionItem => ({
        id: runnable.id,
        label: runnable.label,
        icon: runnable.icon,
        isRunning: runningIds.includes(runnable.id),
        run: () => {
            run(runnable, action).catch(console.error);
        },
    });

    return { toItem };
}
