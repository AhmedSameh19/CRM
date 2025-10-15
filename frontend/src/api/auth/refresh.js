export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    const refreshToken = req.cookies.refresh_token;
    if (!refreshToken) {
        return res.status(401).json({ message: 'No refresh token' });
    }

    try {
        const requestData = {
            grant_type: 'refresh_token',
            client_id: process.env.REACT_APP_AUTH_CLIENT_ID,
            client_secret: process.env.REACT_APP_AUTH_CLIENT_SECRET,
            refresh_token: refreshToken
        };

        const response = await fetch(`${process.env.REACT_APP_GIS_AUTH_ENDPOINT}/oauth/token`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestData)
        });

        if (!response.ok) {
            // Clear cookies if refresh fails
            res.setHeader('Set-Cookie', [
                'access_token=; HttpOnly; Secure; SameSite=Strict; Max-Age=0; Path=/',
                'refresh_token=; HttpOnly; Secure; SameSite=Strict; Max-Age=0; Path=/'
            ]);
            return res.status(401).json({ message: 'Failed to refresh token' });
        }

        const tokenResponse = await response.json();

        // Set new cookies
        res.setHeader('Set-Cookie', [
            `access_token=${tokenResponse.access_token}; HttpOnly; Secure; SameSite=Strict; Max-Age=${tokenResponse.expires_in}; Path=/`,
            `refresh_token=${tokenResponse.refresh_token}; HttpOnly; Secure; SameSite=Strict; Path=/`
        ]);

        return res.status(200).json({ message: 'Token refreshed' });
    } catch (error) {
        console.error('Token refresh error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
} 