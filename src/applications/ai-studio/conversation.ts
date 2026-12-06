export type PreparedImageMetadata = {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  provenance: string;
  downloadName?: string;
};

export type ConversationTurn = {
  id: string;
  prompt: string;
  response: string;
  image?: PreparedImageMetadata;
};

export type Conversation = {
  id: string;
  title: string;
  turns: readonly ConversationTurn[];
};

export const demoConversation: Conversation = {
  id: "cream-product-ad",
  title: "Рекламный визуал увлажняющего крема",
  turns: [
    {
      id: "cream-product-ad-composition",
      prompt:
        "Подготовь рекламную композицию для демонстрационного увлажняющего крема: светлый минималистичный фон, мягкие тени и ощущение свежести. Оставь свободное пространство слева для будущего текста, сам текст на изображение не добавляй.",
      response:
        "Для первого варианта можно взять тёплый светлый фон, мягкую боковую тень и несколько капель воды рядом с упаковкой. Оставлю композицию спокойной и сохраню чистое пространство слева.",
    },
    {
      id: "cream-product-ad-refinement",
      prompt:
        "Уточни композицию: сделай свет немного ярче, поставь упаковку правее и сохрани свободную область слева. Фон и тени оставь мягкими, без надписей и дополнительных декоративных элементов.",
      response:
        "Поняла уточнение: смещаю упаковку вправо и усиливаю мягкое освещение. Слева останется свободная область, а фон и сдержанные тени сохранят прежнее настроение.",
    },
  ],
};
