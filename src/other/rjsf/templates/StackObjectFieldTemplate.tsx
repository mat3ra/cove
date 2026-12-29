import Stack from "@mui/material/Stack";
import { ObjectFieldTemplateProps } from "@rjsf/utils";
import React from "react";

export function StackObjectFieldTemplate(props: ObjectFieldTemplateProps) {
    const { properties } = props;
    return (
        <Stack
            spacing={2}
            sx={{
                width: "100%",
            }}>
            {properties.map((element) => element?.content)}
        </Stack>
    );
}
