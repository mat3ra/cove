/* eslint-disable @typescript-eslint/no-explicit-any */
import Grid from "@mui/material/Grid";
import {
    ArrayFieldItemTemplateProps,
    buttonId,
    FormContextType,
    RJSFSchema,
    StrictRJSFSchema,
} from "@rjsf/utils";
import React, { CSSProperties } from "react";

export default function ArrayFieldItemTemplate<
    T = any,
    S extends StrictRJSFSchema = RJSFSchema,
    F extends FormContextType = any,
>(props: ArrayFieldItemTemplateProps<T, S, F>) {
    const { children, buttonsProps, hasToolbar, uiSchema, registry } = props;
    const {
        disabled,
        readonly,
        hasCopy,
        hasMoveDown,
        hasMoveUp,
        hasRemove,
        fieldPathId,
        onCopyItem,
        onRemoveItem,
        onMoveDownItem,
        onMoveUpItem,
    } = buttonsProps;
    const { CopyButton, MoveDownButton, MoveUpButton, RemoveButton } =
        registry.templates.ButtonTemplates;
    const btnStyle: CSSProperties = {
        flex: 1,
        paddingLeft: 6,
        paddingRight: 6,
        fontWeight: "bold",
        minWidth: 0,
    };
    return (
        <Grid
            container
            className="ArrayFieldItemTemplate"
            sx={{
                alignItems: "center",
            }}>
            <Grid style={{ overflow: "visible" }} size="grow">
                {children}
            </Grid>

            {hasToolbar && (
                <Grid>
                    {(hasMoveUp || hasMoveDown) && (
                        <MoveUpButton
                            id={buttonId(fieldPathId, "moveUp")}
                            className="rjsf-array-item-move-up"
                            style={btnStyle}
                            disabled={disabled || readonly || !hasMoveUp}
                            onClick={onMoveUpItem}
                            uiSchema={uiSchema}
                            registry={registry}
                        />
                    )}
                    {(hasMoveUp || hasMoveDown) && (
                        <MoveDownButton
                            id={buttonId(fieldPathId, "moveDown")}
                            className="rjsf-array-item-move-down"
                            style={btnStyle}
                            disabled={disabled || readonly || !hasMoveDown}
                            onClick={onMoveDownItem}
                            uiSchema={uiSchema}
                            registry={registry}
                        />
                    )}
                    {hasCopy && (
                        <CopyButton
                            id={buttonId(fieldPathId, "copy")}
                            className="rjsf-array-item-copy"
                            style={btnStyle}
                            disabled={disabled || readonly}
                            onClick={onCopyItem}
                            uiSchema={uiSchema}
                            registry={registry}
                        />
                    )}
                    {hasRemove && (
                        <RemoveButton
                            id={buttonId(fieldPathId, "remove")}
                            className="rjsf-array-item-remove"
                            style={btnStyle}
                            disabled={disabled || readonly}
                            onClick={onRemoveItem}
                            uiSchema={uiSchema}
                            registry={registry}
                        />
                    )}
                </Grid>
            )}
        </Grid>
    );
}
