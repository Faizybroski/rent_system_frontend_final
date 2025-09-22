import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Stack,
  TextField,
  Typography,
  Container,
  Alert
} from '@mui/material';

export default function EditProfile() {
  const [user, setUser] = useState({
    name: '',
    email: '',
    username: ''
  });

  const [passwords, setPasswords] = useState({
    password: '',
    confirmPassword: ''
  });

  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);

  const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });

  const fetchUser = async () => {
    try {
      const token = localStorage.getItem('rm_api_token');
      const response = await axios.get(`${import.meta.env.VITE_APP_API_URL}/api/user`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json'
        }
      });
      setUser({
        name: response.data.name || '',
        email: response.data.email || '',
        username: response.data.username || ''
      });
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  };

  const handleProfileChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const handleProfileSubmit = async () => {
    setProfileMessage({ type: '', text: '' });
    try {
      setLoadingProfile(true);
      const token = localStorage.getItem('rm_api_token');
      await axios.put(`${import.meta.env.VITE_APP_API_URL}/api/user/update-profile`, user, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json'
        }
      });
      await fetchUser();
      setProfileMessage({ type: 'success', text: 'Profile updated successfully' });
    } catch (error) {
      setProfileMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to update profile'
      });
    } finally {
      setLoadingProfile(false);
    }
  };

  const handlePasswordSubmit = async () => {
    setPasswordMessage({ type: '', text: '' });

    if (passwords.password !== passwords.confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'Passwords do not match' });
      return;
    }

    try {
      setLoadingPassword(true);
      const token = localStorage.getItem('rm_api_token');
      await axios.put(
        `${import.meta.env.VITE_APP_API_URL}/api/user/update-password`,
        {
          password: passwords.password
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json'
          }
        }
      );
      setPasswords({ password: '', confirmPassword: '' });
      setPasswordMessage({ type: 'success', text: 'Password updated successfully' });
    } catch (error) {
      setPasswordMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to update password'
      });
    } finally {
      setLoadingPassword(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <Container maxWidth="sm">
      <Stack spacing={4} alignItems="center" sx={{ mt: 5, mb: 5 }}>
        <Card sx={{ width: '100%' }}>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              Edit Profile
            </Typography>
            {profileMessage.text && (
              <Alert severity={profileMessage.type} sx={{ mb: 2 }}>
                {profileMessage.text}
              </Alert>
            )}
            <Typography variant="subtitle1" sx={{ mb: 2 }}>
              Basic Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Name"
                  name="name"
                  fullWidth
                  value={user.name}
                  onChange={handleProfileChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Username"
                  name="username"
                  fullWidth
                  value={user.username}
                  onChange={handleProfileChange}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Email"
                  name="email"
                  fullWidth
                  value={user.email}
                  onChange={handleProfileChange}
                />
              </Grid>
            </Grid>
            <Box mt={3} textAlign="right">
              <Button
                variant="contained"
                onClick={handleProfileSubmit}
                disabled={loadingProfile}
              >
                Update Profile
              </Button>
            </Box>
          </CardContent>
        </Card>

        <Card sx={{ width: '100%' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Change Password
            </Typography>
            {passwordMessage.text && (
              <Alert severity={passwordMessage.type} sx={{ mb: 2 }}>
                {passwordMessage.text}
              </Alert>
            )}
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="New Password"
                  name="password"
                  type="password"
                  fullWidth
                  value={passwords.password}
                  onChange={handlePasswordChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Confirm Password"
                  name="confirmPassword"
                  type="password"
                  fullWidth
                  value={passwords.confirmPassword}
                  onChange={handlePasswordChange}
                />
              </Grid>
            </Grid>
            <Box mt={3} textAlign="right">
              <Button
                variant="contained"
                color="secondary"
                onClick={handlePasswordSubmit}
                disabled={loadingPassword}
              >
                Update Password
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Stack>
    </Container>
  );
}
