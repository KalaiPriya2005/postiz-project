import { ProvidersInterface } from '@gitroom/backend/services/auth/providers.interface';

export class OauthProvider implements ProvidersInterface {
  private readonly authUrl: string;
  private readonly baseUrl: string;
  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly frontendUrl: string;
  private readonly tokenUrl: string;
  private readonly userInfoUrl: string;

  constructor() {
    const {
      POSTIZ_OAUTH_AUTH_URL,
      POSTIZ_OAUTH_CLIENT_ID,
      POSTIZ_OAUTH_CLIENT_SECRET,
      POSTIZ_OAUTH_TOKEN_URL,
      POSTIZ_OAUTH_URL,
      POSTIZ_OAUTH_USERINFO_URL,
      FRONTEND_URL,
    } = process.env;

    if (!POSTIZ_OAUTH_USERINFO_URL)
      throw new Error(
        'POSTIZ_OAUTH_USERINFO_URL environment variable is not set'
      );
    if (!POSTIZ_OAUTH_URL)
      throw new Error('POSTIZ_OAUTH_URL environment variable is not set');
    if (!POSTIZ_OAUTH_TOKEN_URL)
      throw new Error('POSTIZ_OAUTH_TOKEN_URL environment variable is not set');
    if (!POSTIZ_OAUTH_CLIENT_ID)
      throw new Error('POSTIZ_OAUTH_CLIENT_ID environment variable is not set');
    if (!POSTIZ_OAUTH_CLIENT_SECRET)
      throw new Error(
        'POSTIZ_OAUTH_CLIENT_SECRET environment variable is not set'
      );
    if (!POSTIZ_OAUTH_AUTH_URL)
      throw new Error('POSTIZ_OAUTH_AUTH_URL environment variable is not set');
    if (!FRONTEND_URL)
      throw new Error('FRONTEND_URL environment variable is not set');

    this.authUrl = POSTIZ_OAUTH_AUTH_URL;
    this.baseUrl = POSTIZ_OAUTH_URL;
    this.clientId = POSTIZ_OAUTH_CLIENT_ID;
    this.clientSecret = POSTIZ_OAUTH_CLIENT_SECRET;
    this.frontendUrl = FRONTEND_URL;
    this.tokenUrl = POSTIZ_OAUTH_TOKEN_URL;
    this.userInfoUrl = POSTIZ_OAUTH_USERINFO_URL;
  }

  generateLink(): string {
    const params = new URLSearchParams({
      client_id: this.clientId,
      scope: 'public_profile,pages_show_list,pages_read_engagement,pages_manage_posts',
      response_type: 'code',
      redirect_uri: `${this.frontendUrl}/integrations/social/facebook`,
    });

    return `${this.authUrl}?${params.toString()}`;
  }

  async getToken(code: string): Promise<string> {
    const response = await fetch(`${this.tokenUrl}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: this.clientId,
        client_secret: this.clientSecret,
        code,
        redirect_uri: `${this.frontendUrl}/integrations/social/facebook`,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Token request failed: ${error}`);
    }

    const { access_token } = await response.json();
    return access_token;
  }

  async getUser(access_token: string): Promise<{ email: string; id: string }> {
    const response = await fetch(`${this.userInfoUrl}`, {
      headers: {
        Authorization: `Bearer ${access_token}`,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`User info request failed: ${error}`);
    }

    const { email, id } = await response.json();
    return { email, id };
  }

  async getPages(accessToken: string) {
    const response = await fetch(`https://graph.facebook.com/v20.0/me/accounts?access_token=${accessToken}`);
    const { data, error } = await response.json();
    
    if (error) {
      throw new Error(error.message || 'Failed to fetch pages');
    }

    if (!data || data.length === 0) {
      return [];
    }

    return data.map((page: any) => ({
      id: page.id,
      name: page.name,
      accessToken: page.access_token,
    }));
  }

  async postToPage(pageId: string, pageAccessToken: string, message: string) {
    const response = await fetch(`https://graph.facebook.com/v20.0/${pageId}/feed`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        access_token: pageAccessToken,
      }),
    });

    const result = await response.json();
    if (result.error) {
      throw new Error(result.error.message || 'Failed to post to page');
    }

    return result;
  }
}
