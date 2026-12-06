import { AppInstanceContext } from "./AppInstanceContext";
import { AppActionsContext } from "./AppActions";
import { appRegistry } from "../windows/appRegistry";
import type { AppInstanceLifecycle } from "../windows/appInstanceLifecycle";
import type { AppId } from "../windows/types";

type Props = {
  appId: AppId;
  lifecycle: AppInstanceLifecycle;
  actions: {
    onOpenWorks: () => void;
    onOpenResume: () => void;
    onOpenContacts: () => void;
  };
};

export function AppView({ appId, lifecycle, actions }: Props) {
  const AppComponent = appRegistry[appId].Component;
  return (
    <AppInstanceContext.Provider value={lifecycle}>
      <AppActionsContext.Provider value={actions}>
        <AppComponent />
      </AppActionsContext.Provider>
    </AppInstanceContext.Provider>
  );
}
