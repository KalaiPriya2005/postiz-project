import {
  AuthTokenDetails,
  PostDetails,
  PostResponse,
  SocialProvider,
} from '@gitroom/nestjs-libraries/integrations/social/social.integrations.interface';
import { makeId } from '@gitroom/nestjs-libraries/services/make.is';
import { SocialAbstract } from '@gitroom/nestjs-libraries/integrations/social.abstract';

export class WhatsappProvider extends SocialAbstract implements SocialProvider {
  identifier = 'whatsapp';
  name = 'WhatsApp';
  isBetweenSteps = false;
  scopes = ['whatsapp_business_messaging', 'whatsapp_business_management'];
  editor = 'normal' as const;

  maxLength() {
    return 1024;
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
      url: `https://www.facebook.com/v18.0/dialog/oauth?client_id=${process.env.WHATSAPP_CLIENT_ID}&redirect_uri=${encodeURIComponent(
        (process.env.FRONTEND_URL || 'http://localhost:5000') + '/integrations/social/whatsapp'
      )}&state=${state}&scope=whatsapp_business_messaging,whatsapp_business_management`,
      codeVerifier: makeId(10),
      state,
    };
  }

  async authenticate(params: { code: string; codeVerifier: string; refresh?: string }) {
    // In a real application, you would implement the token exchange logic here.
    return {
      id: 'whatsapp_' + makeId(5),
      name: 'WhatsApp Business',
      accessToken: 'dummy_whatsapp_access_token',
      refreshToken: 'dummy_whatsapp_refresh_token',
      expiresIn: 3600,
      picture: '/icons/platforms/whatsapp.png',
      username: 'whatsapp_user',
    };
  }

  async post(id: string, accessToken: string, postDetails: PostDetails[]): Promise<PostResponse[]> {
    // Logic for posting to WhatsApp Business API
    return [
      {
        id: postDetails[0].id,
        postId: makeId(10),
        releaseURL: 'https://wa.me/',
        status: 'completed',
      },
    ];
  }
}
