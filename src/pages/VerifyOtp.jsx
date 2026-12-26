import React, { useState } from 'react';
import { Container, Form, Button, Alert } from 'react-bootstrap';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { apiRequest } from '../Api';
import '../css/Auth.css';

const VerifyOtp = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  // Opened /verify directly, without signing up first
  if (!state?.email) return <Navigate to="/signup" replace />;

  const send = async (path, body) => {
    setError('');
    setNotice('');
    setLoading(true);
    try {
      return await apiRequest(path, { method: 'POST', body: JSON.stringify(body) });
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = await send('/api/auth/verify', { email: state.email, otp });
    if (data) navigate('/auth', { replace: true, state: { verified: true } });
  };

  const handleResend = async () => {
    const data = await send('/api/auth/resend', { email: state.email });
    if (data) setNotice(data.message);
  };

  return (
    <Container fluid className="auth-screen d-flex flex-column justify-content-center align-items-center">
      <div className="auth-card">
        <button type="button" className="auth-back" onClick={() => navigate('/signup')}>
          ← Back to sign up
        </button>

        <h1 className="auth-title">Check your email</h1>
        <p className="text-center">
          Enter the 6-digit code sent to <strong>{state.email}</strong>. Check spam too.
        </p>

        {error && <Alert variant="danger">{error}</Alert>}
        {notice && <Alert variant="success">{notice}</Alert>}

        <Form onSubmit={handleSubmit} className="auth-form">
          <Form.Control
            className="mb-4 text-center fs-3"
            aria-label="Verification code"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000000"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
          />

          <Button type="submit" variant="" className="signin-btn w-100" disabled={loading || otp.length !== 6}>
            {loading ? 'PLEASE WAIT...' : 'VERIFY EMAIL'}
          </Button>
        </Form>

        <div className="create-account">
          Didn't get it?{' '}
          <button type="button" className="forgot-btn" onClick={handleResend} disabled={loading}>
            Resend code
          </button>
        </div>
      </div>
    </Container>
  );
};

export default VerifyOtp;