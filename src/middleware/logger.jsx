const AUTH_API_URL = 'http://20.244.56.144/evaluation-service/auth';
const LOG_API_URL = 'http://20.244.56.144/evaluation-service/logs';

const CLIENT_ID = 'ae9158f6-785f-4eaf-8afe-be9cd3916234';
const CLIENT_SECRET = 'WkvqfrNvRmbwcJqR';

let accessToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJrdXNoYWwucGFuZGV5ODUwQGdtYWlsLmNvbSIsImV4cCI6MTc1NzMyNDMzNywiaWF0IjoxNzU3MzIzNDM3LCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiYzEwMzJmMmEtOTljZS00YTllLTljMGQtMmUwYjU3MWIzYjJmIiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoia3VzaGFsIHBhbmRleSIsInN1YiI6ImFlOTE1OGY2LTc4NWYtNGVhZi04YWZlLWJlOWNkMzkxNjIzNCJ9LCJlbWFpbCI6Imt1c2hhbC5wYW5kZXk4NTBAZ21haWwuY29tIiwibmFtZSI6Imt1c2hhbCBwYW5kZXkiLCJyb2xsTm8iOiIyMjAxNjQxNTQwMDU0IiwiYWNjZXNzQ29kZSI6InNBV1R1UiIsImNsaWVudElEIjoiYWU5MTU4ZjYtNzg1Zi00ZWFmLThhZmUtYmU5Y2QzOTE2MjM0IiwiY2xpZW50U2VjcmV0IjoiV2t2cWZyTnZSbWJ3Y0pxUiJ9.mK2EKjOxf0saQhntF3QAK3_YEVqjBBwNArb2Jq5vM6w";
let tokenExpiryTime =  Date.now() + 1757324337 * 1000;

async function getAuthToken() {
  const now = Date.now();
  // Check if token exists and is not expired
  if (accessToken && now < tokenExpiryTime) {
    return accessToken;
  }

  try {
    const response = await fetch(AUTH_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clientId: CLIENT_ID,
        clientSecret: CLIENT_SECRET,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Failed to obtain access token');
    }

    accessToken = data.access_token;
    tokenExpiryTime = now + data.expires_in * 1000; 
    return accessToken;
  } catch (error) {
    console.error('Authentication failed:', error);
    return null;
  }
}

/**
 * Logs a message to the external log server.
 * @param {string} level - The log level ('debug', 'info', 'warn', 'error', 'fatal').
 * @param {string} packageName - The package name ('component', 'hook', 'page', 'state', 'style').
 * @param {string} message - The log message.
 */
export async function Log(level, packageName, message) {
  const token = await getAuthToken();
  if (!token) {
    console.error('Skipping log: No authentication token available.');
    return;
  }

  const requestBody = {
    stack: 'frontend',
    level: level.toLowerCase(),
    package: packageName.toLowerCase(),
    message,
  };

  try {
    const response = await fetch(LOG_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      console.error('Failed to send log:', await response.json());
    }
  } catch (error) {
    console.error('Network error while sending log:', error);
  }
}