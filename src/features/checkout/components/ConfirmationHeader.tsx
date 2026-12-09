import { HeaderBar } from './HeaderBar';
import { HelpLink } from './HelpLink';

/** P2·14, 16, 16b, 16c and 51 header: logo and Help. */
export function ConfirmationHeader() {
  return <HeaderBar end={<HelpLink className="hidden md:flex" />} />;
}
