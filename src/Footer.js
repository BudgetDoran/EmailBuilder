import React from 'react';
import { Box, Container, Typography } from '@mui/material';

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        py: 3,
        px: 2,
        mt: 'auto',
        backgroundColor: '#f0f0f0', // light gray background
        textAlign: 'center',
      }}
    >
      <Container maxWidth="sm">
        <Typography variant="body2" color="text.secondary">
        Made with ❤️
        </Typography>
        <Typography variant="body2" color="text.secondary">
        IT Growth Enablement Hub © {new Date().getFullYear()}
        </Typography>
      </Container>
    </Box>
  );
};

export default Footer;