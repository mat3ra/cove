import { useCallback, useState } from "react";

import type { ActionItem } from "../actions/GridActionsContext";
import type { ExplorerAction } from "../types";

type Runnable = Pick<ExplorerAction, "id" | "label" | "icon">;

/** Makes items for buttons and menus. Until an async action ends, its button shows a loader. */
export function useActionRunner(onError: (error: unknown, message: string) => void) {
    const [runningIds, setRunningIds] = useState<string[]>([]);

    const showRunning = useCallback(async (id: string, running: Promise<void>) => {
        setRunningIds((ids) => [...ids, id]);

        try {
            await running;
        } finally {
            setRunningIds((ids) => ids.filter((runningId) => runningId !== id));
        }
    }, []);

    const toItem = useCallback(
        ({ id, label, icon }: Runnable, action: () => void | Promise<void>): ActionItem => ({
            id,
            label,
            icon,
            isRunning: runningIds.includes(id),
            run: async () => {
                try {
                    const running = action();

                    if (running) {
                        await showRunning(id, running);
                    }
                } catch (error) {
                    onError(error, `Failed: ${label}`);
                }
            },
        }),
        [runningIds, showRunning, onError],
    );

    return { toItem };
}
