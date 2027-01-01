import React from "react";

import JSONViewer from "../../../../other/object-viewer/json-viewer";

/** A document as JSON, to look at only. */
export function DocumentViewer({ document }: { document: object }) {
    return <JSONViewer src={document} onUpdate={() => undefined} />;
}
