import { render } from '@testing-library/react';

import {
  AppleIcon,
  ArrowRightIcon,
  BellIcon,
  CalendarIcon,
  CameraIcon,
  CheckIcon,
  ClockIcon,
  ChevronDownIcon,
  CloseIcon,
  DocumentIcon,
  EyeIcon,
  EyeOffIcon,
  GearIcon,
  HomeIcon,
  LockIcon,
  LogOutIcon,
  MailIcon,
  MenuIcon,
  MessageIcon,
  PauseIcon,
  PhoneIcon,
  PlayCircleIcon,
  PlayIcon,
  ReportIcon,
  ShieldIcon,
  SpinnerIcon,
  StarIcon,
  UploadIcon,
  UserIcon,
  WalletIcon,
} from '.';

describe('icons', () => {
  it.each([
    ['AppleIcon', AppleIcon],
    ['ArrowRightIcon', ArrowRightIcon],
    ['BellIcon', BellIcon],
    ['CalendarIcon', CalendarIcon],
    ['CameraIcon', CameraIcon],
    ['CheckIcon', CheckIcon],
    ['ClockIcon', ClockIcon],
    ['ChevronDownIcon', ChevronDownIcon],
    ['CloseIcon', CloseIcon],
    ['DocumentIcon', DocumentIcon],
    ['EyeIcon', EyeIcon],
    ['EyeOffIcon', EyeOffIcon],
    ['GearIcon', GearIcon],
    ['HomeIcon', HomeIcon],
    ['LockIcon', LockIcon],
    ['LogOutIcon', LogOutIcon],
    ['MailIcon', MailIcon],
    ['MenuIcon', MenuIcon],
    ['MessageIcon', MessageIcon],
    ['PauseIcon', PauseIcon],
    ['PhoneIcon', PhoneIcon],
    ['PlayCircleIcon', PlayCircleIcon],
    ['PlayIcon', PlayIcon],
    ['ReportIcon', ReportIcon],
    ['ShieldIcon', ShieldIcon],
    ['SpinnerIcon', SpinnerIcon],
    ['StarIcon', StarIcon],
    ['UploadIcon', UploadIcon],
    ['UserIcon', UserIcon],
    ['WalletIcon', WalletIcon],
  ])('%s is decorative and accepts a className', (_name, Icon) => {
    const { container } = render(<Icon className="size-4" />);

    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveClass('size-4');
  });
});
