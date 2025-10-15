export async function isAuthenticated() {
  console.log('🔍 [authStatus] isAuthenticated() called');
  console.log('🔍 [authStatus] Current cookies:', document.cookie);
  
  try {
    console.log('🔍 [authStatus] Making request to /api/auth/check...');
    const res = await fetch('/api/auth/check', { credentials: 'include' });
    console.log('🔍 [authStatus] Auth check response status:', res.status);
    console.log('🔍 [authStatus] Auth check response headers:', Object.fromEntries(res.headers.entries()));
    
    if (!res.ok) {
      console.log('❌ [authStatus] Auth check failed, response not ok');
      return false;
    }
    
    const data = await res.json();
    console.log('🔍 [authStatus] Auth check response data:', data);
    console.log('🔍 [authStatus] Authentication result:', data.authenticated);
    return data.authenticated;
  } catch (error) {
    console.error('❌ [authStatus] Error in isAuthenticated:', error);
    return false;
  }
} 