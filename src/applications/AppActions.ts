import { createContext } from "react";

export type AppActions = {
  onOpenWorks?: () => void;
  onOpenResume?: () => void;
  onOpenContacts?: () => void;
};

export const AppActionsContext = createContext<AppActions>({});
