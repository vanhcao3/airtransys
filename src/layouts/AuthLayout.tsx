import React from 'react';
import {Outlet} from 'react-router-dom';
import {Box, Container, Paper, Typography} from '@mui/material';
import DarkModeToggle from '../components/DarkModeToggle';
import LanguageSwitcher from '../components/LanguageSwitcher';
import {useTranslation} from 'react-i18next';

type AuthLayoutProps = object

export const AuthLayout: React.FC<AuthLayoutProps> = () => {
  const {t} = useTranslation();

  return (
    <Box className="min-h-screen flex flex-col bg-background-light dark:bg-background-dark">
      <Box className="p-4 flex justify-end space-x-3">
        <LanguageSwitcher/>
        <DarkModeToggle/>
      </Box>
      <Container maxWidth="sm" className="flex-grow flex items-center justify-center py-8">
        <Paper elevation={3} className="w-full p-6 sm:p-8 bg-surface-light dark:bg-surface-dark rounded-lg shadow-lg">
          <Box className="mb-6 text-center">
            <Typography
              variant="h4"
              component="h1"
              className="font-bold text-primary-dark dark:text-primary-dark mb-2"
            >
              {t('app.name')}
            </Typography>
          </Box>
          <Outlet/>
        </Paper>
      </Container>
      <Box
        component="footer"
        className="p-4 text-center text-text-light dark:text-text-dark"
      >
        <Typography variant="body2">
          {t('app.copyright', {year: new Date().getFullYear()})}
        </Typography>
      </Box>
    </Box>
  );
};

export default AuthLayout;
