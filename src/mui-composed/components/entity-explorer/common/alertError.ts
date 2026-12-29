import { showErrorAlert } from "../../../../other/alerts";

/** The default `onError`. */
export function alertError(error: unknown, message: string) {
    console.error(error);
    showErrorAlert(message);
}
