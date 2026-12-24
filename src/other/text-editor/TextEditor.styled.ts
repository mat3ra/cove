import { styled } from "@mui/material/styles";

export const EditorContainer = styled("div")(() => ({
    backgroundColor: "white",
}));

/** Wraps the TOAST UI element in both modes, so React never detaches it while TOAST UI owns it. */
export const ContentContainer = styled("div")<{ isViewer: boolean }>(({ theme, isViewer }) =>
    isViewer
        ? { border: "1px solid " + theme.palette.border.dark, padding: theme.spacing(1) }
        : { height: "100%" },
);
