import { Theme } from "@mui/material/styles";

const chips = (): Theme["components"] => {
    return {
        MuiChip: {
            styleOverrides: {
                root: {
                    fontSize: "12px",
                },
            },
        },
    };
};

export default chips;
