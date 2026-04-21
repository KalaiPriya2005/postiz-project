import {
  AuthTokenDetails,
  PostDetails,
  PostResponse,
  SocialProvider,
} from '@gitroom/nestjs-libraries/integrations/social/social.integrations.interface';
import { makeId } from '@gitroom/nestjs-libraries/services/make.is';
import { SocialAbstract } from '@gitroom/nestjs-libraries/integrations/social.abstract';

export class EmailProvider extends SocialAbstract implements SocialProvider {
  identifier = 'email';
  name = 'Email';
  isBetweenSteps = false;
  scopes = ['send'];
  editor = 'html' as const;

  maxLength() {
    return 10000;
  }

  async refreshToken(refreshToken: string): Promise<AuthTokenDetails> {
    return {
      refreshToken: '',
      expiresIn: 0,
      accessToken: '',
      id: '',
      name: '',
      picture: '',
      username: '',
    };
  }

  async generateAuthUrl() {
    const state = makeId(10);
    return {
      url: `https://generic-email-oauth.local/auth?client_id=${process.env.EMAIL_CLIENT_ID}&redirect_uri=${encodeURIComponent(
        (process.env.FRONTEND_URL || 'http://localhost:5000') + '/integrations/social/email'
      )}&state=${state}`,
      codeVerifier: makeId(10),
      state,
    };
  }

  async authenticate(params: { code: string; codeVerifier: string; refresh?: string }) {
    // In a real application, you would implement the token exchange logic here.
    return {
      id: 'email_' + makeId(5),
      name: 'Email Connector',
      accessToken: 'dummy_email_access_token',
      refreshToken: 'dummy_email_refresh_token',
      expiresIn: 3600,
      picture: '/icons/platforms/email.png',
      username: 'email_user',
    };
  }

  async post(id: string, accessToken: string, postDetails: PostDetails[]): Promise<PostResponse[]> {
    return [
      {
        id: postDetails[0].id,
        postId: makeId(10),
        releaseURL: 'mailto:',
        status: 'completed',
      },
    ];
  }
}
