import type { Route } from "./+types/contacts";
import { PortfolioRoutePage } from "../pages/PortfolioRoutePage";
import { createContactsMetadata } from "../shared/seo";

export const meta: Route.MetaFunction = createContactsMetadata;

export default function ContactsRoute() {
  return <PortfolioRoutePage section="contacts" />;
}
