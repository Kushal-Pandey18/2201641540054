import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';

const API_BASE_URL = 'http://localhost:5000/api'; // Replace with your actual backend endpoint

// Mocking a client-side click tracker for demonstration
const trackClick = (shortenedUrl) => {
  const storedUrls = JSON.parse(localStorage.getItem('shortenedUrls') || '[]');
  const urlEntry = storedUrls.find(entry => entry.shortenedUrl === shortenedUrl);

  if (urlEntry) {
    const clickData = {
      timestamp: new Date().toISOString(),
      source: document.referrer || 'direct',
      location: 'Mock Location' // You can use a geocoding API here for a real implementation
    };
    urlEntry.clicks.push(clickData);
    localStorage.setItem('shortenedUrls', JSON.stringify(storedUrls));
  }
};

function RedirectHandler() {
  const { shortcode } = useParams();

  useEffect(() => {
    const handleRedirect = async () => {
      if (!shortcode) return;

      try {
        const response = await fetch(`${API_BASE_URL}/resolve/${shortcode}`);
        const data = await response.json();
        
        if (response.ok) {
          const { originalUrl, shortenedUrl } = data;
          trackClick(shortenedUrl);
          window.location.href = originalUrl;
        } else {
          // Redirect to a "Not Found" page if the shortcode doesn't exist
          window.location.href = '/not-found';
        }
      } catch (error) {
        // Handle network errors or other issues
        console.error('Redirection failed:', error);
        window.location.href = '/error';
      }
    };
    
    handleRedirect();
  }, [shortcode]);

  return <div>Redirecting...</div>;
}
    
export default RedirectHandler;