import { styled } from "@mui/material/styles";

export const EditorContainer = styled("div")(() => ({
    backgroundColor: "white",
}));

export const ContentContainer = styled("div")<{ isViewer: boolean }>(({ theme, isViewer }) =>
    isViewer
        ? { border: "1px solid " + theme.palette.border.dark, padding: theme.spacing(1) }
        : { height: "100%" },
);
