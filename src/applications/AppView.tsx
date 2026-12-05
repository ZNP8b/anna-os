import { AppActionsContext } from "./AppActions";
import { appRegistry } from "../windows/appRegistry";
import type { AppId } from "../windows/types";

type Props = {
  appId: AppId;
  actions: {
    onOpenWorks: () => void;
    onOpenContacts: () => void;
  };
};

export function AppView({ appId, actions }: Props) {
  const AppComponent = appRegistry[appId].Component;
  return (
    <AppActionsContext.Provider value={actions}>
      <AppComponent />
    </AppActionsContext.Provider>
  );
}
