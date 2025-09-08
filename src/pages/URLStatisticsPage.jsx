import React, { useState, useEffect } from 'react';
import { Container, Typography, Card, CardContent, List, ListItem, ListItemText, Divider } from '@mui/material';

function URLStatisticsPage() {
  const [urlStats, setUrlStats] = useState([]);

  useEffect(() => {
    const storedUrls = JSON.parse(localStorage.getItem('shortenedUrls') || '[]');
    setUrlStats(storedUrls);
  }, []);

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom>
        URL Shortener Statistics
      </Typography>
      {urlStats.length > 0 ? (
        <List>
          {urlStats.map((stat) => (
            <Card key={stat.id} sx={{ mb: 2 }}>
              <CardContent>
                <Typography variant="h6">
                  Shortened URL: <a href={stat.shortenedUrl}>{stat.shortenedUrl}</a>
                </Typography>
                <Typography>Original URL: {stat.originalUrl}</Typography>
                <Typography>Creation Date: {new Date(stat.creationDate).toLocaleString()}</Typography>
                <Typography>Expiry Date: {new Date(stat.expiryDate).toLocaleString()}</Typography>
                <Typography>Total Clicks: {stat.clicks.length}</Typography>

                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle1" gutterBottom>Detailed Clicks:</Typography>
                <List dense>
                  {stat.clicks.map((click, index) => (
                    <ListItem key={index}>
                      <ListItemText
                        primary={`Timestamp: ${new Date(click.timestamp).toLocaleString()}`}
                        secondary={`Source: ${click.source || 'N/A'}, Location: ${click.location || 'N/A'}`}
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          ))}
        </List>
      ) : (
        <Typography>No shortened URLs created yet.</Typography>
      )}
    </Container>
  );
}

export default URLStatisticsPage;