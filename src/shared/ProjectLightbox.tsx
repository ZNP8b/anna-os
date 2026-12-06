import Lightbox from "yet-another-react-lightbox";
import Captions from "yet-another-react-lightbox/plugins/captions";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";

const plugins = [Captions, Zoom];
const labels = {
  Previous: "Предыдущее изображение",
  Next: "Следующее изображение",
  Close: "Закрыть просмотр",
  Slide: "Изображение",
  Carousel: "Галерея изображений",
  Lightbox: "Просмотр изображения",
  "Photo gallery": "Галерея изображений",
  "{index} of {total}": "{index} из {total}",
  Caption: "Подпись",
  "Show captions": "Показать подписи",
  "Hide captions": "Скрыть подписи",
  "Zoom in": "Увеличить",
  "Zoom out": "Уменьшить",
};

type Props = {
  open: boolean;
  close: () => void;
  index: number;
  slides: {
    src: string;
    alt: string;
    width: number;
    height: number;
    title?: string;
    description?: string;
  }[];
  prefersReducedMotion: boolean;
  onView: (index: number) => void;
  onExited: () => void;
  className: string;
};

export default function ProjectLightbox({
  open,
  close,
  index,
  slides,
  prefersReducedMotion,
  onView,
  onExited,
  className,
}: Props) {
  return (
    <Lightbox
      open={open}
      close={close}
      index={index}
      slides={slides}
      plugins={plugins}
      labels={labels}
      captions={{ descriptionTextAlign: "start", descriptionMaxLines: 6 }}
      animation={
        prefersReducedMotion
          ? { fade: 0, swipe: 0, navigation: 0 }
          : { fade: 180, swipe: 250, navigation: 180 }
      }
      on={{
        view: ({ index: activeIndex }) => onView(activeIndex),
        exited: onExited,
      }}
      className={className}
    />
  );
}
