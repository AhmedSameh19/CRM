import Cookies from 'js-cookie';

const AUTH_ENDPOINT = 'https://auth.aiesec.org';
const CLIENT_ID = '0Bwg6JeTDUb6h0O9SHNkOwepr3W34gcwVjj_VsLr9vs';
const CLIENT_SECRET = 'Phri0eCQcwTjnnkji4wFLUJhSQ6qbJwTsqWc6tFCL7M';

export const getAccessToken = () => {
  const accessToken = Cookies.get('access_token');
  if (accessToken && accessToken !== '') {
    return accessToken;
  }
  throw new Error('No access token found');
};

export const refreshAccessToken = async () => {
  const refreshToken = Cookies.get('refresh_token');
  if (!refreshToken || refreshToken === '') {
    throw new Error('No refresh token found');
  }

  const requestData = {
    grant_type: 'refresh_token',
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    refresh_token: refreshToken
  };

  try {
    const response = await fetch(`${AUTH_ENDPOINT}/oauth/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData)
    });

    if (response.status !== 200) {
      const errorData = await response.json();
      console.error('Token refresh error:', errorData);
      throw new Error('Error refreshing access token');
    }

    const data = await response.json();
    
    // Update cookies with new tokens
    Cookies.set('access_token', data.access_token, {
      secure: true,
      sameSite: 'strict',
      expires: data.expires_in ? data.expires_in / 86400 : 7 // Convert seconds to days
    });

    if (data.refresh_token) {
      Cookies.set('refresh_token', data.refresh_token, {
        secure: true,
        sameSite: 'strict'
      });
    }

    return data;
  } catch (error) {
    console.error('Token refresh failed:', error);
    throw error;
  }
};

export const isTokenExpired = () => {
  const expiryTime = Cookies.get('token_expiry');
  if (!expiryTime) return true;
  
  return new Date().getTime() > parseInt(expiryTime);
};

export const getValidToken = async () => {
  try {
    if (isTokenExpired()) {
      const newTokens = await refreshAccessToken();
      return newTokens.access_token;
    }
    return getAccessToken();
  } catch (error) {
    console.error('Error getting valid token:', error);
    throw error;
  }
}; 