import {
    getRow,
    openPage,
    shouldShowAlert,
    shouldShowCount,
    shouldShowNames,
    toggleFailingServer,
} from "./helpers";

const getQuickSearch = () => cy.get("#quick-search-autocomplete");

const getRequestNumber = () =>
    cy
        .get("#last-request")
        .invoke("text")
        .then((text) => Number(text.match(/^Request (\d+)/)?.[1]));

const choose = (testId: string, value: string) => {
    cy.get(`[data-testid="${testId}"]`).last().click();
    cy.get(`[role="option"][data-value="${value}"]`).click();
};

const typeValue = (value: string) =>
    cy.get('[data-testid="advanced-search-value"]').last().clear().type(value);

const openEditor = () => cy.get("#advanced-search-tool").click();

const apply = () => cy.get("#advancedSearch-search-button-submit").click();

const typeQuery = (text: string) => {
    cy.get("#advanced-search-type-pro").click();
    cy.get("#pro-search-wrapper .cm-content").type(`{selectall}{del}`);
    cy.get("#pro-search-wrapper .cm-content").type(text, { parseSpecialCharSequences: false });
};

/// The editor passes its text on when it loses the focus. Cypress clicks before React renders that.
const applyQuery = () => {
    cy.get("#pro-search-wrapper .cm-content").blur();
    cy.get("#proSearch-search-button-submit").click();
};

const GALLIUM_NAMES = ["Gallium arsenide", "Gallium nitride"];

const saveGalliumSearch = () => {
    openEditor();
    typeValue("gall");
    cy.get("#advancedSearch-search-button-save").click();
    cy.get("#save-advanced-search-modal-submit-button").should("be.disabled");
    cy.get("#save-advanced-search-modal-input").type("With gallium{enter}");
    cy.get("#save-advanced-search-modal").should("not.exist");
};

const getActiveSearch = () => cy.get(".active-advanced-search-chip");

const openSavedSearches = () =>
    cy.get("#saved-advanced-searches-tool").contains("Saved searches").click();

describe("EntityExplorer: quick search and filters", () => {
    beforeEach(openPage);

    it("applies the text once, when the user stops typing", () => {
        cy.get('[aria-label="Go to next page"]').click();
        getRow("Sodium chloride").should("exist");
        getRequestNumber().then((number) => {
            getQuickSearch().type("sili", { delay: 50 });
            shouldShowNames(["Silicon"]);
            shouldShowCount("1–1 of 1");
            getRequestNumber().should("equal", number + 1);
        });
    });

    it("finds rows and sets by a text and a filter together", () => {
        getQuickSearch().type("ide");
        shouldShowNames([
            "Oxides",
            "Gallium arsenide",
            "Gallium nitride",
            "Indium phosphide",
            "Boron nitride",
            "Molybdenum disulfide",
            "Tungsten diselenide",
            "Lead telluride",
            "Sodium chloride",
        ]);
        cy.get("#toolname-2d").click().should("have.attr", "aria-pressed", "true");
        shouldShowNames(["Boron nitride", "Molybdenum disulfide", "Tungsten diselenide"]);
        cy.get("#toolname-drafts").click();
        cy.contains("No Materials Yet").should("be.visible");

        getQuickSearch().clear();
        shouldShowNames(["Black phosphorus"]);
        cy.get("#toolname-2d").click().should("have.attr", "aria-pressed", "false");
        shouldShowNames(["Gold", "Black phosphorus"]);
    });

    it("keeps a history of the texts, to apply and to remove", () => {
        getQuickSearch().type("   ").blur();
        ["{selectall} gold ", "{selectall}iron", "{selectall}nickel"].forEach((text) => {
            getQuickSearch().type(text).blur();
        });
        shouldShowNames(["Nickel"]);
        getQuickSearch().clear();
        shouldShowCount("1–10 of 20");

        cy.get("#quick-search li").should("have.length", 4);
        cy.contains("#quick-search li", "iron").find("#quick-search-clear").click();
        cy.contains("#quick-search li", "iron").should("not.exist");
        cy.contains("#quick-search li", /^gold$/).click();
        getQuickSearch().should("have.value", "gold");
        shouldShowNames(["Gold"]);

        getQuickSearch().clear().click();
        cy.get("#quick-search #clear").click();
        cy.contains("#quick-search li", "nickel").should("not.exist");
    });

    it("tells about the error when the history cannot be changed", () => {
        getQuickSearch().type("gold").blur();
        getQuickSearch().clear();
        cy.get("#quick-search li").should("have.length", 2);
        toggleFailingServer();

        getQuickSearch().click();
        cy.contains("#quick-search li", "gold").find("#quick-search-clear").click();
        shouldShowAlert("Failed: Remove quick search");
        cy.get("#quick-search #clear").click();
        shouldShowAlert("Failed: Clear quick searches");
        cy.contains("#quick-search li", "gold").should("exist");

        getQuickSearch().type("iron").blur();
        shouldShowAlert("Failed: Save quick search");
    });
});

describe("EntityExplorer: advanced search", () => {
    beforeEach(openPage);

    it("finds rows by a rule, and clears it", () => {
        getRow("Silicon").find('button[aria-label="Copy"]').click({ force: true });
        getRow("Silicon (copy)").should("exist");

        openEditor();
        typeValue("n (");
        apply();
        shouldShowNames(["Silicon (copy)"]);
        cy.get("#advanced-search-editor").should("not.exist");

        openEditor();
        cy.get('[data-testid="advanced-search-value"]').should("have.value", "n (");
        cy.get("#advancedSearch-search-button-clear").click();
        cy.get('[data-testid="advanced-search-value"]').should("have.value", "");
        shouldShowCount("1–10 of 21");
    });

    it("combines several rules, by the type of each field", () => {
        openEditor();
        typeValue("nitride");
        cy.get('.ruleGroup .ruleGroup button:contains("Rule")').click();
        choose("advanced-search-field", "tags");
        choose("advanced-search-operator", "not_equal");
        typeValue("2D");
        apply();
        shouldShowNames(["Gallium nitride"]);

        openEditor();
        cy.get('.ruleGroup .ruleGroup [aria-label="or"]').click();
        apply();
        // All but the 2D materials, with one of them: Boron nitride.
        shouldShowCount("1–10 of 16");
        getRow("Graphene").should("not.exist");
    });

    it("searches dates and booleans by their stored values", () => {
        openEditor();
        choose("advanced-search-field", "createdAt");
        choose("advanced-search-operator", "greater");
        typeValue("01-15-2026 00:00:00");
        apply();
        shouldShowNames(["Nickel", "Iron", "Lead telluride", "Sodium chloride"]);

        openEditor();
        choose("advanced-search-field", "draft");
        apply();
        shouldShowNames(["Gold", "Black phosphorus"]);

        openEditor();
        choose("advanced-search-operator", "!=");
        apply();
        shouldShowCount("1–10 of 18");
    });

    it("searches numbers and texts in the elements of an array", () => {
        openEditor();
        choose("advanced-search-field", "density");
        choose("advanced-search-operator", ">");
        cy.get('[data-testid="advanced-search-value"]')
            .last()
            .should("have.attr", "type", "number");
        typeValue("9");
        apply();
        // As texts, "9" is greater than all of these.
        getRow("Indium phosphide").should("exist");
        shouldShowCount("1–9 of 9");

        openEditor();
        choose("advanced-search-field", "symmetry");
        choose("advanced-search-operator", "contains");
        typeValue("p6");
        apply();
        getRow("Silicon").should("exist");
        getRow("Germanium").should("not.exist");
        shouldShowCount("1–9 of 9");
    });

    it("applies a query written as text, and suggests the fields", () => {
        openEditor();
        typeQuery('{"form');
        cy.get(".cm-tooltip-autocomplete").should("contain.text", '"formula"');

        typeQuery('{"formula": "C"}');
        applyQuery();
        shouldShowNames(["Graphene", "Diamond"]);
    });

    it("does not apply a text that is not JSON", () => {
        openEditor();
        typeQuery("not JSON");
        applyQuery();
        shouldShowAlert("provide query as valid JSON");
        cy.get("#advanced-search-editor").should("exist");
        shouldShowCount("1–10 of 20");
    });
});

describe("EntityExplorer: saved searches", () => {
    beforeEach(() => {
        openPage();
        saveGalliumSearch();
        shouldShowNames(GALLIUM_NAMES);
    });

    it("turns a saved search off and on", () => {
        getActiveSearch().should("contain.text", "With gallium");
        getActiveSearch().find(".MuiChip-deleteIcon").click();
        getActiveSearch().should("not.exist");
        shouldShowCount("1–10 of 20");

        openSavedSearches();
        cy.get('[id^="apply-"]').click();
        getActiveSearch().should("contain.text", "With gallium");
        shouldShowNames(GALLIUM_NAMES);
    });

    it("changes a saved search that is on", () => {
        getActiveSearch().click();
        cy.get("#advanced-search-editor input").first().clear().type("Renamed");
        typeValue("gallium n");
        cy.get("#advancedSearch-button-save").click();

        cy.get("#advanced-search-editor").should("not.exist");
        getActiveSearch().should("contain.text", "Renamed");
        shouldShowNames(["Gallium nitride"]);
    });

    it("asks before it deletes a saved search", () => {
        openSavedSearches();
        cy.get('[id^="remove-"]').click();
        cy.get("#search-delete-confirm").should("contain.text", "With gallium");
        getActiveSearch().should("exist");

        cy.get("#search-delete-confirm-submit-button").click();
        cy.get("#search-delete-confirm").should("not.exist");
        getActiveSearch().should("not.exist");
        shouldShowCount("1–10 of 20");
    });
});
