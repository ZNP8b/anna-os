import type { AppId } from "../windows/types";

const appDescriptions: Record<AppId, string> = {
  about: "Здесь появится согласованная информация об авторе портфолио.",
  works: "Здесь появятся согласованные демонстрационные материалы проектов.",
  contacts: "Здесь появятся контактные данные после их предоставления.",
  resume: "Здесь появится согласованное содержание резюме.",
};

export function AppView({ appId }: { appId: AppId }) {
  return (
    <div>
      <p>Демонстрационная версия.</p>
      <p>{appDescriptions[appId]}</p>
    </div>
  );
}
