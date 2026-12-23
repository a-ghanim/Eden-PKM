import { Link } from "wouter";
import { Page } from "@/components/Page";

export default function NotFound() {
  return (
    <Page title="There is no page here." note="The link may be old, or the address has a typo.">
      <Link href="/" className="link inline-flex min-h-11 items-center">
        Back to your library
      </Link>
    </Page>
  );
}
