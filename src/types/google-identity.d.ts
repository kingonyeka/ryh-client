// The small part of Google Identity Services (https://accounts.google.com/gsi/client) we use.
// Typed here rather than with a package, so no dependency is added.

type GoogleCredentialResponse = { credential: string };

type GoogleButtonOptions = {
  type?: 'standard' | 'icon';
  theme?: 'outline' | 'filled_blue' | 'filled_black';
  size?: 'large' | 'medium' | 'small';
  text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
  shape?: 'rectangular' | 'pill' | 'circle' | 'square';
  logo_alignment?: 'left' | 'center';
  width?: number;
};

interface Window {
  google?: {
    accounts: {
      id: {
        initialize(options: {
          client_id: string;
          callback: (response: GoogleCredentialResponse) => void;
          ux_mode?: 'popup' | 'redirect';
          context?: 'signin' | 'signup' | 'use';
        }): void;
        renderButton(parent: HTMLElement, options: GoogleButtonOptions): void;
      };
    };
  };
}
