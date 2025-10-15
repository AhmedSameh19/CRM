import { getAccessTokenFromOauth } from '../../services/authService';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    try {
        const code = req.query.code;
        if (!code) {
            return res.status(400).json({ message: 'Authorization code is required' });
        }

        const authResponse = await getAccessTokenFromOauth(code);
        const redirectUri = req.cookies.redirect_uri || process.env.REACT_APP_BASE_URL || '/';

        // Set secure cookies
        res.setHeader('Set-Cookie', [
            `access_token=${authResponse.access_token}; HttpOnly; Secure; SameSite=Strict; Max-Age=${authResponse.expires_in}; Path=/`,
            `refresh_token=${authResponse.refresh_token}; HttpOnly; Secure; SameSite=Strict; Path=/`
        ]);

        // Redirect to the intended destination
        res.redirect(302, redirectUri);
    } catch (error) {
        console.error('Auth callback error:', error);
        res.redirect('/login?error=auth_failed');
    }
} 