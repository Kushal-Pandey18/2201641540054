import React, { useState } from 'react';
import { Container, TextField, Button, Grid, Typography, Card, CardContent, Alert } from '@mui/material';
import { Log } from '../middleware/logger';
import { v4 as uuidv4 } from 'uuid';

const API_BASE_URL = 'http://localhost:5000/api';

const isUrlValid = (url) => {
  try {
    new URL(url);
    return true;
  } catch (e) {
    return false;
  }
};

const getShortenedUrl = async (longUrl, validity, customCode) => {
  const requestBody = { longUrl, validity, customCode };
  Log('info', 'page', `Attempting to shorten URL: ${longUrl}`);

  try {
    const response = await fetch(`${API_BASE_URL}/shorten`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });
    
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to shorten URL.');
    }

    Log('info', 'page', `URL shortened successfully. Shortcode: ${data.shortcode}`);
    return data;
  } catch (error) {
    Log('fatal', 'page', `API call to shorten URL failed: ${error.message}`);
    throw error;
  }
};

function URLShortenerPage() {
  const [urlInput, setUrlInput] = useState({ longUrl: '', validity: '', customCode: '' });
  const [results, setResults] = useState([]);
  const [submissionError, setSubmissionError] = useState('');

  // Handle changes for the single URL input
  const handleInputChange = (field) => (event) => {
    setUrlInput({ ...urlInput, [field]: event.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmissionError('');
    setResults([]); // Clear previous results on new submission

    const { longUrl, validity, customCode } = urlInput; 

    if (!longUrl) {
      setSubmissionError('Please enter a URL.');
      Log('warn', 'page', 'User tried to shorten an empty URL.');
      return;
    }

    if (!isUrlValid(longUrl)) {
      Log('error', 'page', `User provided invalid URL: "${longUrl}".`);
      setSubmissionError('Invalid URL provided.');
      return;
    }

    try {
      const parsedValidity = validity ? parseInt(validity) : 30;
      const result = await getShortenedUrl(longUrl, parsedValidity, customCode);
      const newResult = { ...result, originalUrl: longUrl, id: uuidv4(), clicks: [] };
      
      setResults([newResult]); // Set results as an array containing the single new result
      
      const storedUrls = JSON.parse(localStorage.getItem('shortenedUrls') || '[]');
      localStorage.setItem('shortenedUrls', JSON.stringify([...storedUrls, newResult]));
      
      // Optionally clear the input fields after successful submission
      setUrlInput({ longUrl: '', validity: '', customCode: '' });

    } catch (error) {
      setSubmissionError(error.message);
      Log('fatal', 'page', `API call failed: ${error.message}`);
    }
  };

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom>
        URL Shortener
      </Typography>
      {submissionError && <Alert severity="error" sx={{ mb: 2 }}>{submissionError}</Alert>}
      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          
          <Grid item xs={12}> 
            <TextField
              fullWidth
              label="Original URL" // Changed label
              variant="outlined"
              value={urlInput.longUrl}
              onChange={handleInputChange('longUrl')}
              sx={{ mb: 1 }}
            />
            <TextField
              label="Validity (min, optional)"
              variant="outlined"
              value={urlInput.validity}
              onChange={handleInputChange('validity')}
              sx={{ mr: 2 }}
            />
            <TextField
              label="Custom Code (optional)"
              variant="outlined"
              value={urlInput.customCode}
              onChange={handleInputChange('customCode')}
            />
          </Grid>
        </Grid>
        <Button
          type="submit"
          variant="contained"
          color="primary"
          sx={{ mt: 2 }}
        >
          Shorten URL
        </Button>
      </form>
      
      {results.length > 0 && (
        <Grid container spacing={2} sx={{ mt: 4 }}>
          {results.map((result) => ( 
            <Grid item xs={12} key={result.id}> {}
              <Card>
                <CardContent>
                  <Typography variant="h6">Shortened URL:</Typography>
                  <a href={result.shortenedUrl} target="_blank" rel="noopener noreferrer">
                    {result.shortenedUrl}
                  </a>
                  <Typography>Original URL: {result.originalUrl}</Typography>
                  <Typography>Expires: {new Date(result.expiryDate).toLocaleString()}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}

export default URLShortenerPage;