import { render } from '@testing-library/react';

import {
  AppleIcon,
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  PhoneIcon,
  SpinnerIcon,
} from '.';

describe('icons', () => {
  it.each([
    ['AppleIcon', AppleIcon],
    ['CheckIcon', CheckIcon],
    ['EyeIcon', EyeIcon],
    ['EyeOffIcon', EyeOffIcon],
    ['LockIcon', LockIcon],
    ['MailIcon', MailIcon],
    ['PhoneIcon', PhoneIcon],
    ['SpinnerIcon', SpinnerIcon],
  ])('%s is decorative and accepts a className', (_name, Icon) => {
    const { container } = render(<Icon className="size-4" />);

    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveClass('size-4');
  });
});
