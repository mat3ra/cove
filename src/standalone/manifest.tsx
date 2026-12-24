import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import React, { useState } from "react";

import Accordion from "../mui/components/accordion/Accordion";
import ButtonMultiSelect from "../mui/components/button/ButtonMultiSelect";
import CheckboxComponent from "../mui/components/checkbox/Checkbox";
import DatePicker from "../mui/components/custom/date-picker/DatePicker";
import InfoWidget from "../mui/components/custom/widgets/info-widget/InfoWidget";
import TotalWidget from "../mui/components/custom/widgets/total-widget/TotalWidget";
import Dialog from "../mui/components/dialog/Dialog";
import { DefaultDropdownButton } from "../mui/components/dropdown/DefaultDropdownButton";
import IconByName from "../mui/components/icon/IconByName";
import LinearProgress from "../mui/components/linear-progress/LinearProgress";
import InfoPopover from "../mui/components/popover/info-popover/InfoPopover";
import RadioGroup from "../mui/components/radio-group/RadioGroup";
import BasicSelect from "../mui/components/select/BasicSelect";
import StyledStepper from "../mui/components/stepper/Stepper";
import TabsMenu from "../mui/components/tabs/TabsMenu";
import { AccountCard } from "../mui-composed/components/account/AccountCard";
import DraggableGrid from "../mui-composed/components/grid/DraggableGrid";
import DroppableGrid from "../mui-composed/components/grid/DroppableGrid";
import useDndOrderState from "../mui-composed/components/grid/useDndOrderState";
import { LoadingIndicator } from "../mui-composed/components/loading/LoadingIndicator";
import { showErrorAlert, showSuccessAlert } from "../other/alerts";
import CodeMirror from "../other/codemirror/CodeMirror";
import JSONViewer from "../other/object-viewer/json-viewer/JSONViewer";
import PlainTextViewer from "../other/object-viewer/plain-text-viewer/PlainTextViewer";
import TextEditor from "../other/text-editor/TextEditor";
import { AlertProvider } from "../theme/provider/AlertProvider";
import { ButtonTest } from "../theme/themeTest/buttons/Button";
import { ButtonGroupTest } from "../theme/themeTest/buttons/ButtonGroup";
import { IconButtonTest } from "../theme/themeTest/buttons/IconButton";
import { SwitchTest } from "../theme/themeTest/buttons/Switch";
import { ToggleButtonTest } from "../theme/themeTest/buttons/ToggleButton";
import { AutocompleteTest } from "../theme/themeTest/inputs/Autocomplete";
import { SelectTest } from "../theme/themeTest/inputs/Select";
import { TextFieldTest } from "../theme/themeTest/inputs/TextField";
import { TypographyTest } from "../theme/themeTest/typography/Typography";
import EntityExplorerPage from "./entity-explorer/EntityExplorerPage";

export type GalleryEntry = {
    category: string;
    name: string;
    /** Repo path shown under the demo so readers can jump to the source. */
    source: string;
    render: () => React.ReactElement;
};

const noop = () => undefined;

const ICON_NAMES = [
    "entities.workflow",
    "entities.unit",
    "entities.subworkflow",
    "entities.material",
    "shapes.save",
    "shapes.arrow.down",
];

function CheckboxDemo() {
    const [checked, setChecked] = useState(true);
    return (
        <CheckboxComponent
            id="gallery-checkbox"
            label="Enable feature"
            value="feature"
            checked={checked}
            required={false}
            disabled={false}
            className=""
            onChange={(isChecked: boolean) => setChecked(isChecked)}
        />
    );
}

function RadioGroupDemo() {
    const [value, setValue] = useState<string | number>("medium");
    return (
        <RadioGroup
            id="gallery-radio-group"
            label="Precision"
            value={value}
            items={[
                { id: "precision-low", label: "Low", value: "low" },
                { id: "precision-medium", label: "Medium", value: "medium" },
                { id: "precision-high", label: "High", value: "high" },
            ]}
            onChange={(_event, newValue) => setValue(newValue)}
        />
    );
}

function BasicSelectDemo() {
    const [value, setValue] = useState("espresso");
    return (
        <BasicSelect
            id="gallery-basic-select"
            label="Application"
            selectedValue={value}
            options={[
                { id: "espresso", name: "espresso" },
                { id: "vasp", name: "vasp" },
                { id: "nwchem", name: "nwchem" },
            ]}
            onChange={setValue}
        />
    );
}

function StepperDemo() {
    const [activeStep, setActiveStep] = useState(1);
    const steps = ["Material", "Workflow", "Compute", "Submit"];
    return (
        <Stack spacing={2}>
            <StyledStepper activeStep={activeStep} steps={steps} fullWidth />
            <Stack direction="row" spacing={1}>
                <Button
                    size="small"
                    disabled={activeStep === 0}
                    onClick={() => setActiveStep((s) => s - 1)}>
                    Back
                </Button>
                <Button
                    size="small"
                    disabled={activeStep === steps.length - 1}
                    onClick={() => setActiveStep((s) => s + 1)}>
                    Next
                </Button>
            </Stack>
        </Stack>
    );
}

function TabsMenuDemo() {
    const [activeTabIndex, setActiveTabIndex] = useState(0);
    return (
        <Stack spacing={2}>
            <TabsMenu
                tabs={[
                    {
                        itemName: "Overview",
                        className: "gallery-tab",
                        onClick: () => setActiveTabIndex(0),
                    },
                    {
                        itemName: "Results",
                        className: "gallery-tab",
                        onClick: () => setActiveTabIndex(1),
                    },
                    {
                        itemName: "Files",
                        className: "gallery-tab",
                        onClick: () => setActiveTabIndex(2),
                    },
                ]}
                activeTabIndex={activeTabIndex}
            />
            <Typography variant="body2">Active tab index: {activeTabIndex}</Typography>
        </Stack>
    );
}

function DialogDemo() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <Button variant="contained" onClick={() => setOpen(true)}>
                Open dialog
            </Button>
            <Dialog
                id="gallery-dialog"
                open={open}
                titleComponent="Example Dialog"
                onClose={() => setOpen(false)}
                onSubmit={() => setOpen(false)}>
                <Typography sx={{ p: 2 }}>
                    Dialog content goes here. Submit and close are wired to buttons below.
                </Typography>
            </Dialog>
        </>
    );
}

function TextEditorDemo() {
    const [editable, setEditable] = useState(true);
    const [descriptionObject, setDescriptionObject] = useState({
        value: "# Silicon\n\nThe band gap is $$E_g = 1.12$$ eV.\n\n$$math\nE_g = E_c - E_v\n$$",
    });

    return (
        <Stack spacing={1}>
            <Box>
                <Button variant="outlined" onClick={() => setEditable(!editable)}>
                    {editable ? "View" : "Edit"}
                </Button>
            </Box>
            <Box sx={{ height: 300, "& #editor": { height: "100%" } }}>
                <TextEditor
                    editable={editable}
                    descriptionObject={descriptionObject}
                    onSave={setDescriptionObject}
                />
            </Box>
        </Stack>
    );
}

function DraggableGridDemo() {
    const [order, onDragEnd] = useDndOrderState(["Materials", "Workflows", "Jobs"]);

    return (
        <DroppableGrid droppableId="gallery-droppable-grid" onDragEnd={onDragEnd} spacing={2}>
            {order.map((name, index) => (
                <DraggableGrid key={name} draggableId={name} index={index} xs={4}>
                    <Box sx={{ p: 2, border: 1, borderColor: "divider" }}>{name}</Box>
                </DraggableGrid>
            ))}
        </DroppableGrid>
    );
}

function AlertsDemo() {
    return (
        <AlertProvider>
            <Stack direction="row" spacing={1}>
                <Button onClick={() => showSuccessAlert("Material saved")}>Success</Button>
                <Button onClick={() => showErrorAlert("Job failed to submit")}>Error</Button>
            </Stack>
        </AlertProvider>
    );
}

const CODE_MIRROR_INITIAL_CONTENT = "&CONTROL\n    calculation = 'scf'\n/\n";

function CodeMirrorDemo() {
    const [content, setContent] = useState(CODE_MIRROR_INITIAL_CONTENT);
    return (
        <Stack spacing={1}>
            <Button onClick={() => setContent(CODE_MIRROR_INITIAL_CONTENT)}>Reset</Button>
            <CodeMirror
                content={content}
                updateContent={setContent}
                options={{ lineNumbers: true }}
                language="fortran"
            />
            <Typography variant="caption" id="code-mirror-saved-content">
                {content}
            </Typography>
        </Stack>
    );
}

export const GALLERY: GalleryEntry[] = [
    // ---- mui: inputs & controls -------------------------------------------------
    {
        category: "Inputs & Controls",
        name: "ButtonMultiSelect",
        source: "src/mui/components/button/ButtonMultiSelect.tsx",
        render: () => (
            <ButtonMultiSelect
                id="gallery-button-multi-select"
                localStorageKey="gallery-button-multi-select"
                buttonConfigs={[
                    { id: "save", iconName: "shapes.save", label: "Save", onClick: noop },
                    {
                        id: "save-as",
                        iconName: "shapes.save",
                        label: "Save As…",
                        onClick: noop,
                    },
                ]}
            />
        ),
    },
    {
        category: "Inputs & Controls",
        name: "Checkbox",
        source: "src/mui/components/checkbox/Checkbox.tsx",
        render: () => <CheckboxDemo />,
    },
    {
        category: "Inputs & Controls",
        name: "RadioGroup",
        source: "src/mui/components/radio-group/RadioGroup.tsx",
        render: () => <RadioGroupDemo />,
    },
    {
        category: "Inputs & Controls",
        name: "BasicSelect",
        source: "src/mui/components/select/BasicSelect.tsx",
        render: () => <BasicSelectDemo />,
    },
    // ---- mui: layout & navigation -----------------------------------------------
    {
        category: "Layout & Navigation",
        name: "Accordion",
        source: "src/mui/components/accordion/Accordion.tsx",
        render: () => (
            <Accordion header="Important Settings" isExpanded>
                <Typography variant="body2">Accordion body content.</Typography>
            </Accordion>
        ),
    },
    {
        category: "Layout & Navigation",
        name: "TabsMenu",
        source: "src/mui/components/tabs/TabsMenu.tsx",
        render: () => <TabsMenuDemo />,
    },
    {
        category: "Layout & Navigation",
        name: "Stepper",
        source: "src/mui/components/stepper/Stepper.tsx",
        render: () => <StepperDemo />,
    },
    {
        category: "Layout & Navigation",
        name: "Dialog",
        source: "src/mui/components/dialog/Dialog.tsx",
        render: () => <DialogDemo />,
    },
    // ---- mui: display -------------------------------------------------------------
    {
        category: "Display",
        name: "LinearProgress",
        source: "src/mui/components/linear-progress/LinearProgress.tsx",
        render: () => (
            <Stack spacing={2}>
                <LinearProgress percent={25} />
                <LinearProgress percent={60} />
                <LinearProgress percent={90} />
            </Stack>
        ),
    },
    {
        category: "Display",
        name: "InfoPopover",
        source: "src/mui/components/popover/info-popover/InfoPopover.tsx",
        render: () => (
            <InfoPopover id="gallery-info-popover" title="What is this?">
                <Typography variant="body2" sx={{ p: 1 }}>
                    Contextual help content shown on hover/click.
                </Typography>
            </InfoPopover>
        ),
    },
    {
        category: "Display",
        name: "InfoWidget",
        source: "src/mui/components/custom/widgets/info-widget/InfoWidget.tsx",
        render: () => (
            <InfoWidget
                title="Cluster status"
                description="All queues operational"
                content={<Typography variant="h4">98.6%</Typography>}
            />
        ),
    },
    {
        category: "Display",
        name: "TotalWidget",
        source: "src/mui/components/custom/widgets/total-widget/TotalWidget.tsx",
        render: () => (
            <TotalWidget
                id="gallery-total-widget"
                sum={128}
                label="Jobs this month"
                iconName="entities.workflow"
                boxColor="#3d5afe22"
            />
        ),
    },
    {
        category: "Display",
        name: "IconByName",
        source: "src/mui/components/icon/IconByName.tsx",
        render: () => (
            <Stack direction="row" spacing={3}>
                {ICON_NAMES.map((name) => (
                    <Box
                        key={name}
                        sx={{
                            textAlign: "center",
                        }}>
                        <IconByName name={name} fontSize="large" />
                        <Typography
                            variant="caption"
                            sx={{
                                display: "block",
                            }}>
                            {name}
                        </Typography>
                    </Box>
                ))}
            </Stack>
        ),
    },
    // ---- mui-composed ------------------------------------------------------------
    {
        category: "Composed",
        name: "AccountCard",
        source: "src/mui-composed/components/account/AccountCard.tsx",
        render: () => (
            <Stack spacing={2}>
                <AccountCard account={{ name: "Dream Team" }} subtitle="organization" />
                <AccountCard
                    account={{ name: "Jane Researcher" }}
                    subtitle="personal"
                    size="large"
                />
            </Stack>
        ),
    },
    {
        category: "Composed",
        name: "EntityExplorer",
        source: "src/mui-composed/components/entity-explorer/EntityExplorer.tsx",
        render: () => <EntityExplorerPage />,
    },
    {
        category: "Composed",
        name: "LoadingIndicator",
        source: "src/mui-composed/components/loading/LoadingIndicator.tsx",
        render: () => <LoadingIndicator included maxHeight={120} />,
    },
    // ---- other ---------------------------------------------------------------------
    {
        category: "Viewers",
        name: "JSONViewer",
        source: "src/other/object-viewer/json-viewer/JSONViewer.tsx",
        render: () => (
            <JSONViewer
                src={{ name: "Silicon FCC", formula: "Si", lattice: { type: "FCC", a: 3.867 } }}
                onUpdate={noop}
            />
        ),
    },
    {
        category: "Inputs & Controls",
        name: "DefaultDropdownButton",
        source: "src/mui/components/dropdown/DefaultDropdownButton.tsx",
        render: () => (
            <DefaultDropdownButton fullWidth={false}>Select a model</DefaultDropdownButton>
        ),
    },
    {
        category: "Inputs & Controls",
        name: "DatePicker",
        source: "src/mui/components/custom/date-picker/DatePicker.tsx",
        render: () => <DatePicker onChange={noop} isMaxOption />,
    },
    {
        category: "Composed",
        name: "DroppableGrid",
        source: "src/mui-composed/components/grid/DroppableGrid.tsx",
        render: () => <DraggableGridDemo />,
    },
    {
        category: "Other",
        name: "TextEditor",
        source: "src/other/text-editor/TextEditor.tsx",
        render: () => <TextEditorDemo />,
    },
    {
        category: "Other",
        name: "CodeMirror",
        source: "src/other/codemirror/CodeMirror.tsx",
        render: () => <CodeMirrorDemo />,
    },
    {
        category: "Other",
        name: "Alerts",
        source: "src/theme/provider/AlertProvider.tsx",
        render: () => <AlertsDemo />,
    },
    {
        category: "Viewers",
        name: "PlainTextViewer",
        source: "src/other/object-viewer/plain-text-viewer/PlainTextViewer.tsx",
        render: () => (
            <PlainTextViewer src={"Si2\n1.0\n0.0 2.734 2.734\n2.734 0.0 2.734\n2.734 2.734 0.0"} />
        ),
    },
    // ---- theme test harness --------------------------------------------------------
    {
        category: "Theme",
        name: "Buttons",
        source: "src/theme/themeTest/buttons/",
        render: () => (
            <Stack spacing={2}>
                <ButtonTest />
                <IconButtonTest />
                <ButtonGroupTest />
                <ToggleButtonTest />
                <SwitchTest />
            </Stack>
        ),
    },
    {
        category: "Theme",
        name: "Inputs",
        source: "src/theme/themeTest/inputs/",
        render: () => (
            <Stack spacing={2}>
                <TextFieldTest />
                <AutocompleteTest />
                <SelectTest />
            </Stack>
        ),
    },
    {
        category: "Theme",
        name: "Typography",
        source: "src/theme/themeTest/typography/Typography.tsx",
        render: () => <TypographyTest />,
    },
];
