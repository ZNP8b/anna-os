import { PortfolioRoutePage } from "../pages/PortfolioRoutePage";
import { createContactsMetadata } from "../shared/seo";

export const meta = createContactsMetadata;

export default function ContactsRoute() {
  return <PortfolioRoutePage section="contacts" />;
}
