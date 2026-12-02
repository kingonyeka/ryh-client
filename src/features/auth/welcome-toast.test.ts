import { welcomeBackToast } from './welcome-toast';

describe('welcomeBackToast', () => {
  it('greets the member by first name', () => {
    expect(welcomeBackToast({ fullName: 'Jane Test' })).toEqual({
      title: 'Welcome back, Jane',
      description: "You're logged in.",
    });
  });
});
