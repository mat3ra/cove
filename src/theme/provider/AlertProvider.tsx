/* eslint-disable react/jsx-props-no-spreading */
import Alert from "@mui/material/Alert";
import GlobalStyles from "@mui/material/GlobalStyles";
import { CustomContentProps, SnackbarContent, SnackbarProvider, useSnackbar } from "notistack";
import React, { forwardRef } from "react";

const SNACKBAR_CONTAINER_CLASS_NAME = "cove-snackbar-container";

const customBasicAlert = forwardRef<HTMLDivElement, CustomContentProps>(
    ({ id, variant, ...props }, ref) => {
        const { closeSnackbar } = useSnackbar();
        const mappedVariant = variant === "default" ? "info" : variant;
        return (
            <SnackbarContent ref={ref}>
                <Alert
                    severity={mappedVariant}
                    className={`alert alert-${mappedVariant}`}
                    onClose={() => closeSnackbar(id)}
                    variant="filled">
                    {props.message}
                </Alert>
            </SnackbarContent>
        );
    },
);

export function AlertProvider({ children }: { children: React.ReactNode }) {
    return (
        <>
            <GlobalStyles
                styles={{ [`.${SNACKBAR_CONTAINER_CLASS_NAME}`]: { maxWidth: "500px" } }}
            />
            <SnackbarProvider
                maxSnack={3}
                autoHideDuration={4000}
                Components={{
                    error: customBasicAlert,
                    warning: customBasicAlert,
                    info: customBasicAlert,
                    success: customBasicAlert,
                    default: customBasicAlert,
                }}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                classes={{ containerRoot: SNACKBAR_CONTAINER_CLASS_NAME }}>
                {children}
            </SnackbarProvider>
        </>
    );
}
