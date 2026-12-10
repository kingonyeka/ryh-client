import { maskPhone } from './mask-phone';

describe('maskPhone', () => {
  it.each([
    ['+15550142290', '+1 (•••) •••-2290'],
    ['+1 555 014 2290', '+1 (•••) •••-2290'],
    ['+2348031234567', '+••• ••• 4567'],
    ['+447700900123', '+••• ••• 0123'],
  ])('masks %p as %p', (phone, masked) => {
    expect(maskPhone(phone)).toBe(masked);
  });
});
