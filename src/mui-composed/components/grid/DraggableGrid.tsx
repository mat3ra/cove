/* eslint-disable react/jsx-props-no-spreading */
import { Draggable } from "@hello-pangea/dnd";
import Grid from "@mui/material/Grid";
import React from "react";

interface Props {
    draggableId: string;
    index: number;
    children?: React.ReactNode | React.ReactNode[];
    xs?: number;
    md?: number;
    xl?: number;
}

export default function DraggableGrid({ draggableId, index, xs, md, xl, children }: Props) {
    return (
        <Draggable draggableId={draggableId} index={index}>
            {(provided) => {
                return (
                    <Grid
                        size={{ xs, md, xl }}
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}>
                        {children}
                    </Grid>
                );
            }}
        </Draggable>
    );
}
