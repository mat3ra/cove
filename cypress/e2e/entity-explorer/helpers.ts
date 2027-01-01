/// To follow a test by hand: `npm run dev:standalone`, then /cove/#EntityExplorer. The page starts
/// with 2 sets and 18 materials at the top level, see `src/standalone/entity-explorer`.

export const shouldShowCount = (text: string) =>
    cy.get(".MuiTablePagination-displayedRows").should("have.text", text);

export function openPage() {
    cy.visit("/#EntityExplorer");
    shouldShowCount("1–10 of 20");
}

export const setMode = (mode: "full" | "select" | "select-sets" | "fixed" | "preview") =>
    cy.get(`button[value="${mode}"]`).click();

/** A request takes 3 seconds then. */
export const toggleSlowServer = () => cy.get("#slow-server").click();

/** The changes fail then, the lists still load. */
export const toggleFailingServer = () => cy.get("#failing-server").click();

export const getRow = (name: string) => cy.contains(".MuiDataGrid-row", name);

export const getHeader = (title: string) => cy.contains(".MuiDataGrid-columnHeader", title);

export const openByName = (name: string) => getRow(name).find('[data-field="name"]').click();

export const selectRow = (name: string) => getRow(name).find('input[type="checkbox"]').click();

export const openRowMenu = (name: string) => getRow(name).find('[aria-label="Actions"]').click();

export const getRowMenu = () => cy.get(".context-menu-paper");

export const shouldShowNames = (names: string[]) =>
    cy.get('.MuiDataGrid-row [data-field="name"]').should((cells) => {
        expect([...cells].map(({ innerText }) => innerText.trim())).to.deep.equal(names);
    });

export const shouldShowAlert = (text: string) =>
    cy.get('[role="alert"]').should("contain.text", text);

export const shouldShowLastEvent = (text: string) =>
    cy.get("#last-event").should("have.text", text);
