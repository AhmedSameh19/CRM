export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    // Clear cookies
    res.setHeader('Set-Cookie', [
        'access_token=; HttpOnly; Secure; SameSite=Strict; Max-Age=0; Path=/',
        'refresh_token=; HttpOnly; Secure; SameSite=Strict; Max-Age=0; Path=/'
    ]);

    return res.status(200).json({ message: 'Logged out successfully' });
} 