/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/no-explicit-any */
import Grid from "@mui/material/Grid";
import { useTheme } from "@mui/material/styles";
import {
    buttonId,
    canExpand,
    descriptionId,
    FormContextType,
    getTemplate,
    getUiOptions,
    ObjectFieldTemplateProps,
    RJSFSchema,
    StrictRJSFSchema,
    titleId,
} from "@rjsf/utils";
import React from "react";

/** The `ObjectFieldTemplate` is the template to use to render all the inner properties of an object along with the
 * title and description if available. If the object is expandable, then an `AddButton` is also rendered after all
 * the properties.
 *
 * @param props - The `ObjectFieldTemplateProps` for this component
 */
function ObjectFieldTemplate<
    T = any,
    S extends StrictRJSFSchema = RJSFSchema,
    F extends FormContextType = any,
>({
    description,
    title,
    properties,
    required,
    disabled,
    readonly,
    uiSchema,
    fieldPathId,
    schema,
    formData,
    onAddProperty,
    registry,
}: ObjectFieldTemplateProps<T, S, F>) {
    const theme = useTheme();
    const uiOptions = getUiOptions<T, S, F>(uiSchema);
    const TitleFieldTemplate = getTemplate<"TitleFieldTemplate", T, S, F>(
        "TitleFieldTemplate",
        registry,
        uiOptions,
    );
    const DescriptionFieldTemplate = getTemplate<"DescriptionFieldTemplate", T, S, F>(
        "DescriptionFieldTemplate",
        registry,
        uiOptions,
    );
    // Button templates are not overridden in the uiSchema
    const {
        ButtonTemplates: { AddButton },
    } = registry.templates;
    return (
        <>
            {title && (
                <TitleFieldTemplate
                    id={titleId(fieldPathId)}
                    title={title}
                    required={required}
                    schema={schema}
                    uiSchema={uiSchema}
                    registry={registry}
                />
            )}
            {description && (
                <DescriptionFieldTemplate
                    id={descriptionId(fieldPathId)}
                    description={description}
                    schema={schema}
                    uiSchema={uiSchema}
                    registry={registry}
                />
            )}
            <Grid container spacing={2}>
                {properties.map((element, index) =>
                    // Remove the <Grid> if the inner element is hidden as the <Grid>
                    // itself would otherwise still take up space.
                    element.hidden ? (
                        element.content
                    ) : (
                        <Grid
                            key={index}
                            rowSpacing={theme.spacing(1.25)}
                            size={{
                                xs: 12,
                                sm: 6,
                                md: 4,
                                lg: 3,
                                xl: 2,
                            }}>
                            {element.content}
                        </Grid>
                    ),
                )}
                {canExpand<T, S, F>(schema, uiSchema, formData) && (
                    <Grid
                        container
                        sx={{
                            justifyContent: "flex-end",
                        }}>
                        <Grid>
                            <AddButton
                                id={buttonId(fieldPathId, "add")}
                                className="rjsf-object-property-expand"
                                onClick={onAddProperty}
                                disabled={disabled || readonly}
                                uiSchema={uiSchema}
                                registry={registry}
                            />
                        </Grid>
                    </Grid>
                )}
            </Grid>
        </>
    );
}

export default ObjectFieldTemplate;
