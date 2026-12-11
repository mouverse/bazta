import LogoIcon from "components/icons/logo";
import { SITE_NAME } from "lib/constants";
import Link from "next/link";

export function Logo() {
  return (
    <Link
      href="/"
      prefetch={true}
      className="flex shrink-0 items-center text-brand-ink"
      aria-label={`${SITE_NAME} home`}
    >
      <LogoIcon className="h-8 w-auto md:h-9" aria-hidden="true" />
    </Link>
  );
}
