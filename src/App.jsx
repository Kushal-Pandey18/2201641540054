import React from 'react';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Container, CssBaseline } from "@mui/material";
import URLShortenerPage from "./pages/URLShortenerPage.jsx";
import URLStatisticsPage from "./pages/URLStatisticsPage.jsx";
import RedirectHandler from "./components/RedirectHandler.jsx";

function App() {
  return (
    <Router>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Routes>
          <Route path="/" element={<URLShortenerPage />} />
          <Route path="/stats" element={<URLStatisticsPage />} />
          <Route path="/:shortcode" element={<RedirectHandler />} />
        </Routes>
      </Container>
    </Router>
  );
}

export default App;