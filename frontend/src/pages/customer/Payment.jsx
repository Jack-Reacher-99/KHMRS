import { useState } from 'react';
import {
    Container,
    Typography,
    Paper,
    Box,
    Grid,
    TextField,
    Button,
    Card,
    CardContent,
    Divider,
    Chip,
    Alert,
    useTheme,
    alpha
} from '@mui/material';
import {
    CreditCard,
    Payment,
    Security,
    CheckCircle,
    Lock
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { PageHeader } from '../admin/common';

const PaymentPage = () => {
    const theme = useTheme();
    const navigate = useNavigate();
    const location = useLocation();

    // Get booking details from navigation state
    const bookingDetails = location.state?.bookingDetails || {
        roomType: 'Deluxe Suite',
        roomNumber: '101',
        checkIn: '2025-01-15',
        checkOut: '2025-01-17',
        guests: 2,
        nights: 2,
        totalAmount: 25000
    };

    const [paymentData, setPaymentData] = useState({
        cardNumber: '',
        expiryDate: '',
        cvv: '',
        cardHolderName: '',
        email: '',
        phone: ''
    });

    const [processing, setProcessing] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);

    const handleInputChange = (field, value) => {
        setPaymentData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handlePayment = async () => {
        // Basic validation
        if (!paymentData.cardNumber || !paymentData.expiryDate || !paymentData.cvv || !paymentData.cardHolderName) {
            alert('Please fill in all required fields');
            return;
        }

        setProcessing(true);

        // Simulate payment processing
        setTimeout(() => {
            setProcessing(false);
            setPaymentSuccess(true);

            // Redirect after success
            setTimeout(() => {
                navigate('/customer/reservations', {
                    state: {
                        paymentSuccess: true,
                        bookingDetails
                    }
                });
            }, 2000);
        }, 3000);
    };

    const formatCardNumber = (value) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        const matches = v.match(/\d{4,16}/g);
        const match = matches && matches[0] || '';
        const parts = [];
        for (let i = 0, len = match.length; i < len; i += 4) {
            parts.push(match.substring(i, i + 4));
        }
        if (parts.length) {
            return parts.join(' ');
        } else {
            return v;
        }
    };

    const formatExpiryDate = (value) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        if (v.length >= 2) {
            return v.substring(0, 2) + '/' + v.substring(2, 4);
        }
        return v;
    };

    if (paymentSuccess) {
        return (
            <Box
                sx={{
                    width: '100%',
                    p: { xs: 1.5, sm: 2 },
                    maxHeight: '78vh',
                    overflowY: 'auto',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '70vh'
                }}
            >
                <Paper
                    sx={{
                        p: 6,
                        textAlign: 'center',
                        background: theme.palette.mode === 'dark'
                            ? `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.9)} 0%, ${alpha(theme.palette.background.paper, 0.7)} 100%)`
                            : `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.9)} 0%, ${alpha(theme.palette.background.paper, 0.7)} 100%)`,
                        backdropFilter: 'blur(20px)',
                        border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                        borderRadius: 3,
                        maxWidth: 500,
                        width: '100%'
                    }}
                >
                    <CheckCircle sx={{ fontSize: 80, color: 'success.main', mb: 3 }} />
                    <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, color: 'success.main' }}>
                        Payment Successful!
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                        Your booking has been confirmed and payment processed successfully.
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Reservation ID: #{Math.random().toString(36).substr(2, 9).toUpperCase()}
                    </Typography>
                </Paper>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                width: '100%',
                p: { xs: 1.5, sm: 2 },
                maxHeight: '78vh',
                overflowY: 'auto'
            }}
        >
            <PageHeader
                title="Secure Payment"
                subtitle="Complete your booking with secure payment"
            />

            <Grid container spacing={4}>
                {/* Booking Summary */}
                <Grid item xs={12} md={4}>
                    <Card
                        sx={{
                            height: 'fit-content',
                            background: theme.palette.mode === 'dark'
                                ? `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.9)} 0%, ${alpha(theme.palette.background.paper, 0.7)} 100%)`
                                : `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.9)} 0%, ${alpha(theme.palette.background.paper, 0.7)} 100%)`,
                            backdropFilter: 'blur(10px)',
                            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                            borderRadius: 3,
                        }}
                    >
                        <CardContent sx={{ p: 3 }}>
                            <Typography variant="h6" gutterBottom sx={{ fontWeight: 700, color: 'primary.main' }}>
                                Booking Summary
                            </Typography>

                            <Box sx={{ mb: 3 }}>
                                <Typography variant="body2" color="text.secondary">Room</Typography>
                                <Typography variant="body1" fontWeight={500}>
                                    {bookingDetails.roomType} - Room {bookingDetails.roomNumber}
                                </Typography>
                            </Box>

                            <Box sx={{ mb: 3 }}>
                                <Typography variant="body2" color="text.secondary">Stay Duration</Typography>
                                <Typography variant="body1" fontWeight={500}>
                                    {new Date(bookingDetails.checkIn).toLocaleDateString()} - {new Date(bookingDetails.checkOut).toLocaleDateString()}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {bookingDetails.nights} night{bookingDetails.nights !== 1 ? 's' : ''}, {bookingDetails.guests} guest{bookingDetails.guests !== 1 ? 's' : ''}
                                </Typography>
                            </Box>

                            <Divider sx={{ my: 2 }} />

                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                <Typography variant="body1">Total Amount</Typography>
                                <Typography variant="h6" fontWeight={700} color="primary.main">
                                    LKR {bookingDetails.totalAmount.toLocaleString()}
                                </Typography>
                            </Box>

                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Security sx={{ fontSize: 16, color: 'success.main' }} />
                                <Typography variant="body2" color="success.main" fontWeight={500}>
                                    Secure Payment
                                </Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Payment Form */}
                <Grid item xs={12} md={8}>
                    <Paper
                        sx={{
                            p: 4,
                            background: theme.palette.mode === 'dark'
                                ? `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.9)} 0%, ${alpha(theme.palette.background.paper, 0.7)} 100%)`
                                : `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.9)} 0%, ${alpha(theme.palette.background.paper, 0.7)} 100%)`,
                            backdropFilter: 'blur(10px)',
                            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                            borderRadius: 3,
                        }}
                    >
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 700, color: 'primary.main', display: 'flex', alignItems: 'center', gap: 1 }}>
                            <CreditCard />
                            Payment Information
                        </Typography>

                        <Alert severity="info" sx={{ mb: 3 }}>
                            <Typography variant="body2">
                                This is a demo payment page. In a real application, this would integrate with a secure payment gateway.
                            </Typography>
                        </Alert>

                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Card Number"
                                    placeholder="1234 5678 9012 3456"
                                    value={paymentData.cardNumber}
                                    onChange={(e) => handleInputChange('cardNumber', formatCardNumber(e.target.value))}
                                    inputProps={{ maxLength: 19 }}
                                    required
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Expiry Date"
                                    placeholder="MM/YY"
                                    value={paymentData.expiryDate}
                                    onChange={(e) => handleInputChange('expiryDate', formatExpiryDate(e.target.value))}
                                    inputProps={{ maxLength: 5 }}
                                    required
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="CVV"
                                    placeholder="123"
                                    value={paymentData.cvv}
                                    onChange={(e) => handleInputChange('cvv', e.target.value.replace(/[^0-9]/g, ''))}
                                    inputProps={{ maxLength: 4 }}
                                    required
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Cardholder Name"
                                    placeholder="John Doe"
                                    value={paymentData.cardHolderName}
                                    onChange={(e) => handleInputChange('cardHolderName', e.target.value)}
                                    required
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Email"
                                    type="email"
                                    placeholder="john@example.com"
                                    value={paymentData.email}
                                    onChange={(e) => handleInputChange('email', e.target.value)}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Phone"
                                    placeholder="+94 77 123 4567"
                                    value={paymentData.phone}
                                    onChange={(e) => handleInputChange('phone', e.target.value)}
                                />
                            </Grid>
                        </Grid>

                        <Box sx={{ mt: 4, p: 3, backgroundColor: alpha(theme.palette.primary.main, 0.05), borderRadius: 2 }}>
                            <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Lock sx={{ fontSize: 16 }} />
                                Your payment information is encrypted and secure. We do not store your card details.
                            </Typography>
                        </Box>

                        <Button
                            fullWidth
                            variant="contained"
                            size="large"
                            onClick={handlePayment}
                            disabled={processing}
                            startIcon={processing ? null : <Payment />}
                            sx={{
                                mt: 3,
                                py: 1.5,
                                fontSize: '1.1rem',
                                fontWeight: 600,
                                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                                '&:hover': {
                                    background: `linear-gradient(135deg, ${theme.palette.secondary.main} 0%, ${theme.palette.primary.main} 100%)`,
                                },
                                '&:disabled': {
                                    background: theme.palette.action.disabledBackground,
                                }
                            }}
                        >
                            {processing ? (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <div className="spinner" style={{ width: 20, height: 20, border: '2px solid #fff', borderTop: '2px solid transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                                    Processing Payment...
                                </Box>
                            ) : (
                                `Pay LKR ${bookingDetails.totalAmount.toLocaleString()}`
                            )}
                        </Button>
                    </Paper>
                </Grid>
            </Grid>

            <style jsx>{`
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `}</style>
        </Box>
    );
};

export default PaymentPage;