import { render } from '@testing-library/react';

import {
  AppleIcon,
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
  MessageIcon,
  PhoneIcon,
  PlayCircleIcon,
  ReportIcon,
  ShieldIcon,
  SpinnerIcon,
  UploadIcon,
  UserIcon,
  WalletIcon,
} from '.';

describe('icons', () => {
  it.each([
    ['AppleIcon', AppleIcon],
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
    ['MessageIcon', MessageIcon],
    ['PhoneIcon', PhoneIcon],
    ['PlayCircleIcon', PlayCircleIcon],
    ['ReportIcon', ReportIcon],
    ['ShieldIcon', ShieldIcon],
    ['SpinnerIcon', SpinnerIcon],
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
