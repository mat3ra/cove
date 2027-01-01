import Alert from "@mui/material/Alert";
import React, { useEffect, useState } from "react";

import { LoadingIndicator } from "../../loading/LoadingIndicator";
import { DocumentViewer } from "./DocumentViewer";

type LoadDocument = (id: string) => Promise<object>;

interface LoadedDocumentProps {
    id: string;
    load: LoadDocument;
}

interface Answer {
    /** What it is the answer of. */
    load: LoadDocument;
    /** Undefined: it has not loaded. */
    document?: object;
}

/** Loads a document and shows it, a loader or that it has failed. */
export function LoadedDocument({ id, load }: LoadedDocumentProps) {
    const [answer, setAnswer] = useState<Answer>();

    useEffect(() => {
        let isLatest = true;

        const show = (document?: object) => {
            if (isLatest) {
                setAnswer({ load, document });
            }
        };

        load(id)
            .then(show)
            .catch((error: unknown) => {
                console.error(error);
                show();
            });

        return () => {
            isLatest = false;
        };
    }, [id, load]);

    if (answer?.load !== load) {
        return <LoadingIndicator included />;
    }

    return answer.document ? (
        <DocumentViewer document={answer.document} />
    ) : (
        <Alert severity="error">Failed to load. Collapse and expand the row to try again.</Alert>
    );
}
