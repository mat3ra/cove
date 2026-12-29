/* eslint-disable react/jsx-props-no-spreading */
import Typography from "@mui/material/Typography";
import { Widgets } from "@rjsf/mui";
import React from "react";

import InfoPopover from "../../../mui/components/popover/info-popover/InfoPopover";
import { PositionInfoPopover } from "./PositionInfoPopover.styled";
import { WidgetWithInfoPopoverProps } from "./types";

const { SelectWidget } = Widgets;

export default function SelectWithInfoPopover(props: WidgetWithInfoPopoverProps) {
    const { uiSchema = {} } = props;
    const infoPopover = uiSchema["ui:options"] && uiSchema["ui:options"].infoPopover;

    return (
        <>
            <SelectWidget {...props} size="small" />
            <PositionInfoPopover>
                <InfoPopover title={infoPopover?.title} iconSize="small">
                    <Typography
                        variant="body2"
                        dangerouslySetInnerHTML={{ __html: infoPopover?.content || "" }}
                        sx={{
                            pb: 2,
                        }}
                    />
                </InfoPopover>
            </PositionInfoPopover>
        </>
    );
}
