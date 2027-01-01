import Add from "@mui/icons-material/Add";
import Input from "@mui/icons-material/Input";
import React from "react";

import type {
    ExplorerAction,
    ExplorerRow,
    ExplorerSet,
    ExplorerSets,
    ExplorerTool,
} from "../types";
import { CreateSetDialog } from "./CreateSetDialog";
import { type TargetSet, MoveToSetDialog } from "./MoveToSetDialog";

/** The tools of a list with sets. */
export function getSetTools({ onCreate }: Partial<ExplorerSets> = {}): ExplorerTool[] {
    return onCreate
        ? [
              {
                  id: "createSet",
                  label: "set",
                  icon: Add,
                  variant: "text",
                  dialog: ({ reload, onClose }) => (
                      <CreateSetDialog
                          onClose={onClose}
                          onSubmit={async (name) => {
                              await onCreate(name);
                              reload();
                          }}
                      />
                  ),
              },
          ]
        : [];
}

/** The actions of a list with sets. */
export function getSetActions({ path = [], onMove }: Partial<ExplorerSets> = {}): ExplorerAction[] {
    return onMove
        ? [
              {
                  id: "moveToSet",
                  label: "Move to set",
                  icon: Input,
                  places: ["selection"],
                  dialog: (movedRows, { rows, reload, onClose }) => (
                      <MoveToSetDialog
                          targets={[...getParentSet(path), ...getOtherSets(rows, movedRows)]}
                          onClose={onClose}
                          onSubmit={async (setId) => {
                              await onMove(
                                  movedRows.map(({ id }) => id),
                                  setId,
                              );
                              reload();
                          }}
                      />
                  ),
              },
          ]
        : [];
}

/** Without a parent the open set is at the top level. */
function getParentSet([openSet, parentSet]: ExplorerSets["path"]): TargetSet[] {
    return openSet ? [{ name: "..", id: parentSet?.id }] : [];
}

function getOtherSets(
    rows: ExplorerRow<object, ExplorerSet>[],
    movedRows: ExplorerRow<object, ExplorerSet>[],
): TargetSet[] {
    const movedIds = movedRows.map(({ id }) => id);

    return rows.flatMap((row) =>
        row.isSet && !movedIds.includes(row.id) ? [{ id: row.id, name: row.entity.name }] : [],
    );
}
