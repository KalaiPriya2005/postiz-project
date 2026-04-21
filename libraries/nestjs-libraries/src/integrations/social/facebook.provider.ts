import {
  AnalyticsData,
  AuthTokenDetails,
  PostDetails,
  PostResponse,
  SocialProvider,
} from '@gitroom/nestjs-libraries/integrations/social/social.integrations.interface';
import * as fs from 'fs';
import * as path from 'path';
import { makeId } from '@gitroom/nestjs-libraries/services/make.is';
import dayjs from 'dayjs';
import { SocialAbstract } from '@gitroom/nestjs-libraries/integrations/social.abstract';
import { FacebookDto } from '@gitroom/nestjs-libraries/dtos/posts/providers-settings/facebook.dto';
import { DribbbleDto } from '@gitroom/nestjs-libraries/dtos/posts/providers-settings/dribbble.dto';
import { Integration } from '@prisma/client';

export class FacebookProvider extends SocialAbstract implements SocialProvider {
  identifier = 'facebook';
  name = 'Facebook Page';
  isBetweenSteps = true; // Enabled so the user will be prompted to select the Page after OAuth
  scopes = [
    'public_profile',
    'pages_show_list',
    'pages_read_engagement',
    'pages_manage_posts',
    'business_management',
  ];
  override maxConcurrentJob = 100; // Facebook has reasonable rate limits
  editor = 'normal' as const;
  maxLength() {
    return 63206;
  }
  dto = FacebookDto;

  override handleErrors(body: string):
    | {
        type: 'refresh-token' | 'bad-body';
        value: string;
      }
    | undefined {
    // Access token validation errors - require re-authentication
    if (body.indexOf('Error validating access token') > -1) {
      return {
        type: 'refresh-token' as const,
        value: 'Please re-authenticate your Facebook account',
      };
    }

    if (body.indexOf('490') > -1) {
      return {
        type: 'refresh-token' as const,
        value: 'Access token expired, please re-authenticate',
      };
    }

    if (body.indexOf('REVOKED_ACCESS_TOKEN') > -1) {
      return {
        type: 'refresh-token' as const,
        value: 'Access token has been revoked, please re-authenticate',
      };
    }

    if (body.indexOf('1366046') > -1) {
      return {
        type: 'bad-body' as const,
        value: 'Photos should be smaller than 4 MB and saved as JPG, PNG',
      };
    }

    if (body.indexOf('1390008') > -1) {
      return {
        type: 'bad-body' as const,
        value: 'You are posting too fast, please slow down',
      };
    }

    // Content policy violations
    if (body.indexOf('1346003') > -1) {
      return {
        type: 'bad-body' as const,
        value: 'Content flagged as abusive by Facebook',
      };
    }

    if (body.indexOf('1404006') > -1) {
      return {
        type: 'bad-body' as const,
        value:
          "We couldn't post your comment, A security check in facebook required to proceed.",
      };
    }

    if (body.indexOf('1404102') > -1) {
      return {
        type: 'bad-body' as const,
        value: 'Content violates Facebook Community Standards',
      };
    }

    // Permission errors
    if (body.indexOf('1404078') > -1) {
      return {
        type: 'refresh-token' as const,
        value: 'Page publishing authorization required, please re-authenticate',
      };
    }

    if (body.indexOf('1609008') > -1) {
      return {
        type: 'bad-body' as const,
        value: 'Cannot post Facebook.com links',
      };
    }

    // Parameter validation errors
    if (body.indexOf('2061006') > -1) {
      return {
        type: 'bad-body' as const,
        value: 'Invalid URL format in post content',
      };
    }

    if (body.indexOf('1349125') > -1) {
      return {
        type: 'bad-body' as const,
        value: 'Invalid content format',
      };
    }

    if (body.indexOf('1404112') > -1) {
      return {
        type: 'bad-body' as const,
        value: 'For security reasons, your account has limited access to the site for a few days',
      };
    }

    if (body.indexOf('Name parameter too long') > -1) {
      return {
        type: 'bad-body' as const,
        value: 'Post content is too long',
      };
    }

    // Service errors - checking specific subcodes first
    if (body.indexOf('1363047') > -1) {
      return {
        type: 'bad-body' as const,
        value: 'Facebook service temporarily unavailable',
      };
    }

    if (body.indexOf('1609010') > -1) {
      return {
        type: 'bad-body' as const,
        value: 'Facebook service temporarily unavailable',
      };
    }

    return undefined;
  }

  async refreshToken(refresh_token: string): Promise<AuthTokenDetails> {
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
    const state = makeId(6);

    // ── Runtime credential debug ──────────────────────────────────────────────
    console.log('[Facebook OAuth DEBUG] FACEBOOK_CLIENT_ID   =', process.env.FACEBOOK_CLIENT_ID   ?? '(not set)');
    console.log('[Facebook OAuth DEBUG] FACEBOOK_APP_ID      =', process.env.FACEBOOK_APP_ID      ?? '(not set)');
    console.log('[Facebook OAuth DEBUG] FACEBOOK_CLIENT_SECRET set?', !!process.env.FACEBOOK_CLIENT_SECRET);
    console.log('[Facebook OAuth DEBUG] FACEBOOK_APP_SECRET   set?', !!process.env.FACEBOOK_APP_SECRET);
    // ─────────────────────────────────────────────────────────────────────────

    const resolvedClientId = process.env.FACEBOOK_CLIENT_ID || process.env.FACEBOOK_APP_ID;
    console.log('[Facebook OAuth DEBUG] Resolved client_id =', resolvedClientId);

    const url = 'https://www.facebook.com/v20.0/dialog/oauth' +
        `?client_id=${resolvedClientId}` +
        `&redirect_uri=${encodeURIComponent(
          `${process.env.FRONTEND_URL}/integrations/social/facebook`
        )}` +
        `&state=${state}` +
        `&scope=${encodeURIComponent(this.scopes.join(','))}`;
    
    console.log('[Facebook OAuth DEBUG] Generated URL:', url);
    console.log('[Facebook OAuth DEBUG] Scopes:', this.scopes);
    
    return {
      url,
      codeVerifier: makeId(10),
      state,
    };
  }

  async reConnect(
    id: string,
    requiredId: string,
    accessToken: string
  ): Promise<Omit<AuthTokenDetails, 'refreshToken' | 'expiresIn'>> {
    const information = await this.fetchPageInformation(accessToken, {
      page: requiredId,
    });

    return {
      id: information.id,
      name: information.name,
      accessToken: information.access_token,
      picture: information.picture,
      username: information.username,
    };
  }

  async authenticate(params: {
    code: string;
    codeVerifier: string;
    refresh?: string;
  }) {
    const logToFile = (msg: string, data?: any) => {
      const logLine = `[${new Date().toISOString()}] ${msg} ${data ? JSON.stringify(data, null, 2) : ''}\n`;
      console.log(msg, data || '');
      try {
        fs.appendFileSync('d:/postiz-app-main/fb-debug.log', logLine);
      } catch (e) {}
    };

    logToFile('[Facebook Auth] Starting authentication with code:', params.code?.substring(0, 10) + '...');
    
    const tokenUrl1 = 'https://graph.facebook.com/v20.0/oauth/access_token' +
      `?client_id=${process.env.FACEBOOK_CLIENT_ID || process.env.FACEBOOK_APP_ID}` +
      `&redirect_uri=${encodeURIComponent(
        `${process.env.FRONTEND_URL}/integrations/social/facebook${
          params.refresh ? `?refresh=${params.refresh}` : ''
        }`
      )}` +
      `&client_secret=${process.env.FACEBOOK_CLIENT_SECRET || process.env.FACEBOOK_APP_SECRET}` +
      `&code=${params.code}`;

    logToFile('[Facebook Auth] Fetching initial access token...');
    const getAccessTokenRes = await fetch(tokenUrl1);
    const getAccessToken = await getAccessTokenRes.json();
    logToFile('[Facebook Auth] Initial token response:', getAccessToken);

    if (getAccessToken.error) {
       logToFile('[Facebook Auth] Error getting initial token:', getAccessToken.error);
       throw new Error(getAccessToken.error.message || 'Failed to get access token');
    }

    const tokenUrl2 = 'https://graph.facebook.com/v20.0/oauth/access_token' +
      '?grant_type=fb_exchange_token' +
      `&client_id=${process.env.FACEBOOK_CLIENT_ID || process.env.FACEBOOK_APP_ID}` +
      `&client_secret=${process.env.FACEBOOK_CLIENT_SECRET || process.env.FACEBOOK_APP_SECRET}` +
      `&fb_exchange_token=${getAccessToken.access_token}&fields=access_token,expires_in`;

    console.log('[Facebook Auth] Exchanging for long-lived token...');
    const access_token_res = await fetch(tokenUrl2);
    const { access_token, error: exchangeError } = await access_token_res.json();
    console.log('[Facebook Auth] Long-lived token response received, error:', exchangeError);

    if (exchangeError) {
       throw new Error(exchangeError.message || 'Failed to exchange token');
    }

    try {
      const { data } = await (
        await fetch(
          `https://graph.facebook.com/v20.0/me/permissions?access_token=${access_token}`
        )
      ).json();
      
      const permissions = data
        ?.filter((d: any) => d.status === 'granted')
        ?.map((p: any) => p.permission) || [];
        
      this.checkScopes(this.scopes, permissions);
    } catch (e) {
      console.warn('[Facebook Auth] Could not verify scopes exactly, but proceeding...', e);
    }

    console.log('[Facebook Auth] Fetching user profile...');
    const profileRes = await fetch(
      `https://graph.facebook.com/v20.0/me?fields=id,name,picture&access_token=${access_token}`
    );
    const { id, name, picture, error: profileError } = await profileRes.json();
    console.log('[Facebook Auth] Profile fetch complete. Error:', profileError);

    if (profileError) {
      throw new Error(profileError.message || 'Failed to fetch profile');
    }

    console.log('[Facebook Auth] Authentication successful for:', name);
    return {
      id,
      name,
      accessToken: access_token,
      refreshToken: access_token,
      expiresIn: dayjs().add(59, 'days').unix() - dayjs().unix(),
      picture: picture?.data?.url || '',
      username: '',
    };
  }

  async pages(accessToken: string) {
    const seenIds = new Set<string>();
    const allPages: any[] = [];

    const logToFile = (msg: string, data?: any) => {
      const logLine = `[${new Date().toISOString()}] ${msg} ${data ? JSON.stringify(data, null, 2) : ''}\n`;
      console.log(msg, data || '');
      try {
        fs.appendFileSync('d:/postiz-app-main/fb-debug.log', logLine);
      } catch (e) {}
    };

    const fetchPaginated = async (startUrl: string, sourceLabel: string) => {
      let nextUrl: string | undefined = startUrl;
      let isFirstPage = true;
      logToFile(`[Facebook Pages] Fetching from ${sourceLabel}: ${startUrl.substring(0, 100)}...`);
      
      while (nextUrl) {
        const res = await fetch(nextUrl);
        const response = await res.json();
        
        if (isFirstPage) {
          logToFile(`[Facebook Pages] ${sourceLabel} Raw Response (First Page):`, response);
          isFirstPage = false;
        }

        logToFile(`[Facebook Pages] ${sourceLabel} response: ${(response.data?.length || 0)} items found`);
        
        if (response.error) {
           logToFile(`[Facebook Pages] ${sourceLabel} API error:`, response.error);
        }

        if (response.data) {
          for (const page of response.data) {
            logToFile(`[Facebook Pages] Found ${sourceLabel} page:`, { id: page.id, name: page.name });
            if (!seenIds.has(page.id)) {
              seenIds.add(page.id);
              allPages.push(page);
            }
          }
        }
        nextUrl = response.paging?.next;
      }
    };

    try {
      const meRes = await fetch(`https://graph.facebook.com/v20.0/me?fields=id,name&access_token=${accessToken}`);
      const meData = await meRes.json();
      logToFile('[Facebook Pages] User Identity:', meData);

      const permsRes = await fetch(`https://graph.facebook.com/v20.0/me/permissions?access_token=${accessToken}`);
      const permsData = await permsRes.json();
      logToFile('[Facebook Pages] Granted Permissions:', permsData.data?.filter((p: any) => p.status === 'granted').map((p: any) => p.permission));
    } catch (err) {
      logToFile('[Facebook Pages] Identity/Permission check failed:', err);
    }

    // Fetch pages the user explicitly shared during the OAuth dialog
    await fetchPaginated(
      `https://graph.facebook.com/v20.0/me/accounts?fields=id,username,name,picture.type(large)&limit=100&access_token=${accessToken}`,
      'User Accounts/Managed Pages'
    );

    // Also fetch pages via Business Manager API to discover pages
    // not selected during the OAuth page selection step
    try {
      let bizUrl: string | undefined =
        `https://graph.facebook.com/v20.0/me/businesses?access_token=${accessToken}`;
      
      logToFile('[Facebook Pages] Fetching Businesses...');

      while (bizUrl) {
        const res = await fetch(bizUrl);
        const bizResponse = await res.json();
        
        logToFile('[Facebook Pages] Businesses Response:', bizResponse);

        if (bizResponse.error) {
           logToFile('[Facebook Pages] Business API error:', bizResponse.error);
        }

        if (bizResponse.data) {
          for (const business of bizResponse.data) {
            logToFile(`[Facebook Pages] Inspecting business: ${business.id} (${business.name})`);
            try {
              await fetchPaginated(
                `https://graph.facebook.com/v20.0/${business.id}/owned_pages?fields=id,username,name,picture.type(large)&limit=100&access_token=${accessToken}`,
                `Business (${business.id}) Owned Pages`
              );
            } catch (err) {
              logToFile(`[Facebook Pages] Error fetching owned pages for biz ${business.id}:`, err);
            }

            try {
              await fetchPaginated(
                `https://graph.facebook.com/v20.0/${business.id}/client_pages?fields=id,username,name,picture.type(large)&limit=100&access_token=${accessToken}`,
                `Business (${business.id}) Client Pages`
              );
            } catch (err) {
              logToFile(`[Facebook Pages] Error fetching client pages for biz ${business.id}:`, err);
            }
          }
        }
        bizUrl = bizResponse.paging?.next;
      }
    } catch (err) {
      logToFile('[Facebook Pages] Business Manager API overall error:', err);
    }

    console.log('[Facebook Pages] Final list of pages discovered:', allPages.map(p => ({ id: p.id, name: p.name })));
    console.log('[Facebook Pages] Total unique pages found:', allPages.length);
    
    return allPages;
  }

  async fetchPageInformation(accessToken: string, data: { page: string }) {
    const pageId = data.page;
    console.log('[Facebook Page Select] Fetching Page info for ID:', pageId);
    if (!accessToken) {
      console.warn('[Facebook Page Select] No user access token available');
    }

    const pageRes = await fetch(
      `https://graph.facebook.com/v20.0/${pageId}?fields=username,access_token,name,picture.type(large)&access_token=${accessToken}`
    );
    const pageData = await pageRes.json();
    console.log('[Facebook Page Select] Response:', JSON.stringify(pageData).substring(0, 100) + '...');

    const {
      id,
      name,
      access_token,
      username,
      picture: {
        data: { url },
      },
    } = pageData;

    return {
      id,
      name,
      access_token,
      picture: url,
      username,
    };
  }

  async post(
    id: string,
    accessToken: string,
    postDetails: PostDetails<FacebookDto>[]
  ): Promise<PostResponse[]> {
    console.log('[Facebook Post] Starting publish process to Page ID:', id);
    console.log('[Facebook Post] Token available:', !!accessToken);

    const [firstPost] = postDetails;

    let finalId = '';
    let finalUrl = '';
    
    try {
      if ((firstPost?.media?.[0]?.path?.indexOf('mp4') || -2) > -1) {
        const payload = {
          file_url: firstPost?.media?.[0]?.path!,
          description: firstPost.message,
          published: true,
        };
        console.log('[Facebook Post] Video payload:', JSON.stringify(payload));
        
        const res = await this.fetch(
          `https://graph.facebook.com/v20.0/${id}/videos?access_token=${accessToken}&fields=id,permalink_url`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
          },
          'upload mp4'
        );
        
        const videoResData = await res.json();
        console.log('[Facebook Post] Video response:', videoResData);
        
        if (videoResData.error) {
           console.error('[Facebook Post] Video Upload Error:', videoResData.error);
           throw new Error(`Video upload failed: ${videoResData.error.message}`);
        }

        finalId = videoResData.id;
        finalUrl = videoResData.permalink_url || `https://www.facebook.com/${finalId}`;
      } else {
        const uploadPhotos = !firstPost?.media?.length
          ? []
          : await Promise.all(
              firstPost.media.map(async (media) => {
                const photoPayload = {
                  url: media.path,
                  published: false,
                };
                console.log('[Facebook Post] Photo upload payload:', JSON.stringify(photoPayload));
                
                const res = await this.fetch(
                  `https://graph.facebook.com/v20.0/${id}/photos?access_token=${accessToken}`,
                  {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(photoPayload),
                  },
                  'upload images slides'
                );
                
                const photoResData = await res.json();
                console.log('[Facebook Post] Photo response:', photoResData);
                
                if (photoResData.error) {
                   console.error('[Facebook Post] Photo Upload Error:', photoResData.error);
                   throw new Error(`Photo upload failed: ${photoResData.error.message}`);
                }

                return { media_fbid: photoResData.id };
              })
            );

        const feedPayload = {
          ...(uploadPhotos?.length ? { attached_media: uploadPhotos } : {}),
          ...(firstPost?.settings?.url
            ? { link: firstPost.settings.url }
            : {}),
          message: firstPost.message,
          published: true,
        };
        console.log('[Facebook Post] Feed payload:', JSON.stringify(feedPayload));

        const res = await this.fetch(
          `https://graph.facebook.com/v20.0/${id}/feed?access_token=${accessToken}&fields=id,permalink_url`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(feedPayload),
          },
          'finalize upload'
        );
        
        const feedResData = await res.json();
        console.log('[Facebook Post] Feed response:', feedResData);
        
        if (feedResData.error) {
           console.error('[Facebook Post] Graph API Feed Error:', feedResData.error);
           throw new Error(`Feed post failed: ${feedResData.error.message}`);
        }

        finalId = feedResData.id;
        finalUrl = feedResData.permalink_url || `https://www.facebook.com/${finalId}`;
      }
    } catch (err) {
      console.error('[Facebook Post] process failed:', err);
      throw err;
    }

    return [
      {
        id: firstPost.id,
        postId: finalId,
        releaseURL: finalUrl,
        status: 'success',
      },
    ];
  }

  async comment(
    id: string,
    postId: string,
    lastCommentId: string | undefined,
    accessToken: string,
    postDetails: PostDetails<FacebookDto>[],
    integration: Integration
  ): Promise<PostResponse[]> {
    const [commentPost] = postDetails;
    const replyToId = lastCommentId || postId;

    const data = await (
      await this.fetch(
        `https://graph.facebook.com/v20.0/${replyToId}/comments?access_token=${accessToken}&fields=id,permalink_url`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...(commentPost.media?.length
              ? { attachment_url: commentPost.media[0].path }
              : {}),
            message: commentPost.message,
          }),
        },
        'add comment'
      )
    ).json();

    return [
      {
        id: commentPost.id,
        postId: data.id,
        releaseURL: data.permalink_url,
        status: 'success',
      },
    ];
  }

  async analytics(
    id: string,
    accessToken: string,
    date: number
  ): Promise<AnalyticsData[]> {
    const until = dayjs().endOf('day').unix();
    const since = dayjs().subtract(date, 'day').unix();

    const { data } = await (
      await fetch(
        `https://graph.facebook.com/v20.0/${id}/insights?metric=page_impressions_unique,page_posts_impressions_unique,page_post_engagements,page_daily_follows,page_video_views&access_token=${accessToken}&period=day&since=${since}&until=${until}`
      )
    ).json();

    return (
      data?.map((d: any) => ({
        label:
          d.name === 'page_impressions_unique'
            ? 'Page Impressions'
            : d.name === 'page_post_engagements'
            ? 'Posts Engagement'
            : d.name === 'page_daily_follows'
            ? 'Page followers'
            : d.name === 'page_video_views'
            ? 'Videos views'
            : 'Posts Impressions',
        percentageChange: 5,
        data: d?.values?.map((v: any) => ({
          total: v.value,
          date: dayjs(v.end_time).format('YYYY-MM-DD'),
        })),
      })) || []
    );
  }

  async postAnalytics(
    integrationId: string,
    accessToken: string,
    postId: string,
    date: number
  ): Promise<AnalyticsData[]> {
    const today = dayjs().format('YYYY-MM-DD');

    try {
      // Fetch post insights from Facebook Graph API as well as total engagement counts
      const [insightsRes, countsRes] = await Promise.all([
        this.fetch(
          `https://graph.facebook.com/v20.0/${postId}/insights?metric=post_impressions_unique,post_reactions_by_type_total,post_clicks,post_clicks_by_type&access_token=${accessToken}`
        ).then(res => res.json()),
        this.fetch(
          `https://graph.facebook.com/v20.0/${postId}?fields=likes.summary(true),comments.summary(true),shares&access_token=${accessToken}`
        ).then(res => res.json())
      ]);

      const data = insightsRes.data;
      const result: AnalyticsData[] = [];

      // Add Insights data
      if (data && data.length > 0) {
        for (const metric of data) {
          const value = metric.values?.[0]?.value;
          if (value === undefined) continue;

          let label = '';
          let total = '';

          switch (metric.name) {
            case 'post_impressions_unique':
              label = 'Impressions';
              total = String(value);
              break;
            case 'post_clicks':
              label = 'Clicks';
              total = String(value);
              break;
            case 'post_reactions_by_type_total':
              if (typeof value === 'object') {
                const totalReactions = Object.values(
                  value as Record<string, number>
                ).reduce((sum: number, v: number) => sum + v, 0);
                label = 'Reactions';
                total = String(totalReactions);
              }
              break;
          }

          if (label) {
            result.push({
              label,
              percentageChange: 0,
              data: [{ total, date: today }],
            });
          }
        }
      }

      // Add actual Public Metrics (Likes, Comments, Shares)
      if (countsRes.likes?.summary?.total_count !== undefined) {
        result.push({
          label: 'Likes',
          percentageChange: 0,
          data: [{ total: String(countsRes.likes.summary.total_count), date: today }],
        });
      }
      
      if (countsRes.comments?.summary?.total_count !== undefined) {
        result.push({
          label: 'Comments',
          percentageChange: 0,
          data: [{ total: String(countsRes.comments.summary.total_count), date: today }],
        });
      }

      if (countsRes.shares?.count !== undefined) {
        result.push({
          label: 'Shares',
          percentageChange: 0,
          data: [{ total: String(countsRes.shares.count), date: today }],
        });
      }

      return result;
    } catch (err) {
      console.error('Error fetching Facebook post analytics:', err);
      return [];
    }
  }
}
