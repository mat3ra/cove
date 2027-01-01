import React, { useState } from "react";

import { AlertProvider } from "../../theme/provider/AlertProvider";
import { type ExplorerMode, MaterialExplorer } from "./components/MaterialExplorer";
import { PageSettings } from "./components/PageSettings";
import { MaterialServer } from "./server/MaterialServer";

const RESPONSE_TIME = 300;
const SLOW_RESPONSE_TIME = 3000;

/**
 * The explorer with everything turned on, for trying it by hand. Its tests open this page too, see
 * `cypress/e2e/entity-explorer`.
 */
export default function EntityExplorerPage() {
    const [server] = useState(() => new MaterialServer());
    const [mode, setMode] = useState<ExplorerMode>("full");
    const [isSlow, setIsSlow] = useState(false);
    const [isFailing, setIsFailing] = useState(false);
    const [lastEvent, setLastEvent] = useState("");

    return (
        <AlertProvider>
            <PageSettings
                mode={mode}
                onModeChange={setMode}
                isSlow={isSlow}
                onSlowChange={(newIsSlow) => {
                    server.responseTime = newIsSlow ? SLOW_RESPONSE_TIME : RESPONSE_TIME;
                    setIsSlow(newIsSlow);
                }}
                isFailing={isFailing}
                onFailingChange={(newIsFailing) => {
                    server.isFailingChanges = newIsFailing;
                    setIsFailing(newIsFailing);
                }}
                lastEvent={lastEvent}
            />
            <MaterialExplorer server={server} mode={mode} onEvent={setLastEvent} />
        </AlertProvider>
    );
}
