import Clear from "@mui/icons-material/Clear";
import QueryBuilder from "@mui/icons-material/QueryBuilder";
import Search from "@mui/icons-material/Search";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import React, { useEffect, useRef, useState } from "react";

import { useGridActions } from "../../hooks/useGridActions";
import type { ExplorerSavedSearches, SavedQuickSearch } from "../../types";
import { HighlightedText } from "./HighlightedText";
import { SearchOption } from "./SearchOption";

const DEBOUNCE_TIME = 700;

const CLEAR_OPTION = { type: "clear", id: "clear", name: "Clear all items" } as const;

type Option = SavedQuickSearch | typeof CLEAR_OPTION;

interface QuickSearchProps {
    /** The applied text. */
    text: string;
    onChange: (text: string) => void;
    /** The history to choose from. */
    savedSearches?: ExplorerSavedSearches;
}

/** The search field: it applies the text when the user stops typing, and saves it on blur. */
export function QuickSearch({ text, onChange, savedSearches }: QuickSearchProps) {
    const { onError } = useGridActions();
    const [inputText, setInputText] = useState(text);
    const [isOpen, setIsOpen] = useState(false);
    // The input also reports the text it starts with.
    const applyLater = useDebounce((newText) => {
        if (newText !== text) {
            onChange(newText);
        }
    });

    const history = (savedSearches?.items ?? []).filter((search) => search.type === "quickSearch");
    const options: Option[] = history.length ? [...history, CLEAR_OPTION] : [];

    const changeText = (newText: string) => {
        setInputText(newText);
        applyLater(newText);
    };

    const saveText = () => {
        const name = inputText.trim();

        if (name) {
            savedSearches
                ?.onAdd({ type: "quickSearch", name, text: name })
                .catch((error) => onError(error, "Failed: Save quick search"));
        }
    };

    const renderOption = (option: Option) =>
        option.type === "clear" ? (
            <SearchOption
                key={option.id}
                id={option.id}
                onClick={() => {
                    savedSearches
                        ?.onRemoveAll("quickSearch")
                        .catch((error) => onError(error, "Failed: Clear quick searches"));
                }}>
                <Typography variant="caption" sx={{ color: "primary.light" }}>
                    {option.name}
                </Typography>
            </SearchOption>
        ) : (
            <SearchOption
                key={option.id}
                id={option.id}
                icon={<QueryBuilder />}
                endIcon={
                    <IconButton
                        id="quick-search-clear"
                        className="SearchOptionClear"
                        size="small"
                        onClick={(event) => {
                            event.preventDefault();
                            savedSearches
                                ?.onRemove(option.id)
                                .catch((error) => onError(error, "Failed: Remove quick search"));
                        }}>
                        <Clear />
                    </IconButton>
                }
                onClick={(event) => {
                    // A click on the clear button is a click on the option too.
                    if (!event.isDefaultPrevented()) {
                        changeText(option.text);
                        setIsOpen(false);
                    }
                }}>
                <HighlightedText text={option.name} query={inputText} />
            </SearchOption>
        );

    return (
        <Box id="quick-search" sx={{ flexGrow: 1 }}>
            <Autocomplete
                id="quick-search-autocomplete"
                open={isOpen}
                onOpen={() => setIsOpen(true)}
                onClose={() => setIsOpen(false)}
                sx={{ width: "100%" }}
                freeSolo
                disablePortal
                disableCloseOnSelect
                value={inputText}
                inputValue={inputText}
                options={options}
                getOptionLabel={(option: string | Option) =>
                    typeof option === "string" ? option : option.name
                }
                onBlur={saveText}
                onInputChange={(_event, newText) => changeText(newText)}
                renderOption={(_props, option) => renderOption(option)}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        variant="outlined"
                        placeholder=""
                        className="SearchInput"
                        size="small"
                        slotProps={{
                            ...params.slotProps,
                            input: {
                                ...params.slotProps.input,
                                onKeyDown: ({ key }) => {
                                    if (key === "Enter") {
                                        setIsOpen(false);
                                    }
                                },
                                startAdornment: <Search fontSize="small" />,
                            },
                        }}
                    />
                )}
            />
        </Box>
    );
}

/** Calls back with the last text, once no other has come for a while. */
function useDebounce(callback: (text: string) => void) {
    const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

    useEffect(() => () => clearTimeout(timerRef.current), []);

    return (text: string) => {
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => callback(text), DEBOUNCE_TIME);
    };
}
