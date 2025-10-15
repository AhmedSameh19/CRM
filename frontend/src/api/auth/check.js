export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    const accessToken = req.cookies.access_token;
    if (!accessToken) {
        return res.status(401).json({ message: 'Not authenticated' });
    }

    try {
        // Verify token with AIESEC API
        const response = await fetch(`${process.env.REACT_APP_GIS_AUTH_ENDPOINT}/current_person`, {
            headers: {
                'Authorization': `Bearer ${accessToken}`
            }
        });

        if (!response.ok) {
            return res.status(401).json({ message: 'Invalid token' });
        }

        return res.status(200).json({ message: 'Authenticated' });
    } catch (error) {
        console.error('Auth check error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
} 