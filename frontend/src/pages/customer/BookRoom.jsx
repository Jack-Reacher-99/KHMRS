import { useState, useEffect } from 'react';
import {
    Container,
    Typography,
    Paper,
    Box,
    Grid,
    TextField,
    Button,
    CircularProgress,
    Alert,
    Card,
    CardContent,
    CardActions,
    Divider,
    alpha,
    useTheme,
    Chip,
    IconButton,
    Tooltip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    DialogContentText
} from '@mui/material';
import toast from 'react-hot-toast';
import {
    Hotel,
    People,
    AttachMoney,
    Add,
    Search,
    Clear,
    KingBed,
    Bathtub,
    Wifi,
    AcUnit,
    Print,
    CheckCircle,
    Error
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { fetchRooms } from '../../store/slices/roomSlice';
import { createReservation } from '../../store/slices/reservationSlice';
import { ROUTES } from '../../constants';
import {
    PageHeader,
    CollapsibleSection,
} from '../admin/common';

const BookRoom = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const theme = useTheme();
    const { user } = useAuthStore();
    const { items: roomsResponse, loading: roomsLoading, error: roomsError } = useSelector((state) => state.rooms);
    const { loading: reservationLoading } = useSelector((state) => state.reservations);

    // Set default dates to today and tomorrow
    const getDefaultCheckInDate = () => {
        const today = new Date();
        return today.toISOString().split('T')[0];
    };

    const getDefaultCheckOutDate = () => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow.toISOString().split('T')[0];
    };

    const [checkInDate, setCheckInDate] = useState(getDefaultCheckInDate());
    const [checkOutDate, setCheckOutDate] = useState(getDefaultCheckOutDate());
    const [guests, setGuests] = useState(1);
    const [bookingDialog, setBookingDialog] = useState({ open: false, room: null, success: false, error: false });

    const rooms = roomsResponse?.data || [];

    // Load rooms on component mount for immediate display
    useEffect(() => {
        dispatch(fetchRooms());
    }, [dispatch]);

    const handleQuickBook = (room) => {
        if (!checkInDate || !checkOutDate) {
            toast.error('Please select check-in and check-out dates first.');
            return;
        }

        // Validate guest count
        if (!guests || guests < 1) {
            toast.error('Please specify the number of guests.');
            return;
        }

        // Validate room capacity
        if (guests > room.capacity) {
            toast.error(`This room can only accommodate ${room.capacity} guests. Please select a different room or reduce the number of guests.`);
            return;
        }

        // Validate dates
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const checkIn = new Date(checkInDate);
        const checkOut = new Date(checkOutDate);

        if (checkIn < today) {
            toast.error('Check-in date cannot be in the past.');
            return;
        }

        if (checkOut <= checkIn) {
            toast.error('Check-out date must be after check-in date.');
            return;
        }

        const nights = calculateNights();
        if (nights < 1) {
            toast.error('Minimum stay is 1 night.');
            return;
        }

        // Open booking confirmation dialog
        setBookingDialog({ open: true, room, success: false });
    };


    const calculateNights = () => {
        if (!checkInDate || !checkOutDate) return 0;
        const start = new Date(checkInDate);
        const end = new Date(checkOutDate);
        const diffTime = Math.abs(end - start);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    };

    return (
        <Box
            sx={{
                width: '100%',
                p: { xs: 1.5, sm: 2 },
                maxHeight: '78vh',
                overflowY: 'auto'
            }}
        >
            {/* Page Header */}
            <PageHeader
                title="Book a Room"
                subtitle="Find and reserve your perfect stay"
            />

            {/* Combined Booking and Rooms Section */}
            <CollapsibleSection
                title={`Room Booking & Available Rooms (${rooms.filter(room => room.capacity >= guests).length})`}
                variant="primary"
                defaultExpanded={true}
            >
                {/* Booking Form */}
                <Box sx={{ mb: 4 }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: 'primary.main' }}>
                        Select Your Dates & Preferences
                    </Typography>
                    <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} sm={6} md={3}>
                            <TextField
                                fullWidth
                                size="small"
                                label="Check-in Date"
                                type="date"
                                value={checkInDate}
                                onChange={(e) => setCheckInDate(e.target.value)}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <TextField
                                fullWidth
                                size="small"
                                label="Check-out Date"
                                type="date"
                                value={checkOutDate}
                                onChange={(e) => setCheckOutDate(e.target.value)}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <TextField
                                fullWidth
                                size="small"
                                label="Guests"
                                type="number"
                                value={guests}
                                onChange={(e) => setGuests(e.target.value)}
                                inputProps={{ min: 1 }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Button
                                fullWidth
                                variant="contained"
                                startIcon={<Search />}
                                onClick={() => {
                                    if (!checkInDate || !checkOutDate) {
                                        toast.error('Please select check-in and check-out dates.');
                                        return;
                                    }
                                    dispatch(fetchRooms());
                                }}
                                sx={{
                                    background: 'linear-gradient(135deg, var(--luxury-primary) 0%, var(--luxury-secondary) 100%)',
                                    '&:hover': {
                                        background: 'linear-gradient(135deg, var(--luxury-secondary) 0%, var(--luxury-primary) 100%)',
                                    }
                                }}
                            >
                                Search
                            </Button>
                        </Grid>
                    </Grid>
                </Box>

                {/* Available Rooms */}
                <Box>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: 'primary.main', mb: 3 }}>
                        Available Rooms
                    </Typography>

                    {roomsLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                            <CircularProgress />
                        </Box>
                    ) : roomsError ? (
                        <Alert severity="error" sx={{ mb: 2 }}>
                            {roomsError}
                        </Alert>
                    ) : (
                        <Grid container spacing={3}>
                            {rooms.filter(room => room.capacity >= guests).map((room) => (
                                <Grid item xs={12} md={6} lg={4} key={room._id}>
                                    <Card
                                        sx={{
                                            height: '100%',
                                            display: 'flex',
                                            minWidth: '18vw',
                                            flexDirection: 'column',
                                            background: theme.palette.mode === 'dark'
                                                ? `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.9)} 0%, ${alpha(theme.palette.background.paper, 0.7)} 100%)`
                                                : `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.9)} 0%, ${alpha(theme.palette.background.paper, 0.7)} 100%)`,
                                            backdropFilter: 'blur(10px)',
                                            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                                            borderRadius: 3,
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                transform: 'translateY(-4px)',
                                                boxShadow: '0 12px 35px rgba(0,0,0,0.15)',
                                                border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
                                            }
                                        }}
                                    >
                                        <CardContent sx={{ flexGrow: 1, p: 3 }}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                                <Typography variant="h6" fontWeight={700}>
                                                    {room.room_type} - Room {room.room_no}
                                                </Typography>
                                                <Chip
                                                    label="Available"
                                                    color="success"
                                                    size="small"
                                                    sx={{ fontWeight: 600 }}
                                                />
                                            </Box>

                                            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mb: 2 }}>
                                                <People sx={{ fontSize: 18, color: 'primary.main' }} />
                                                <Typography variant="body2" color="text.primary" fontWeight={500}>
                                                    Up to {room.capacity} guests
                                                </Typography>
                                            </Box>

                                            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                                                <Tooltip title="King Size Bed">
                                                    <KingBed sx={{ fontSize: 16, color: 'text.secondary' }} />
                                                </Tooltip>
                                                <Tooltip title="Luxury Bathroom">
                                                    <Bathtub sx={{ fontSize: 16, color: 'text.secondary' }} />
                                                </Tooltip>
                                                <Tooltip title="Free WiFi">
                                                    <Wifi sx={{ fontSize: 16, color: 'text.secondary' }} />
                                                </Tooltip>
                                                <Tooltip title="Air Conditioning">
                                                    <AcUnit sx={{ fontSize: 16, color: 'text.secondary' }} />
                                                </Tooltip>
                                            </Box>

                                            <Typography variant="h5" color="primary" fontWeight={700}>
                                                LKR {room.base_rate?.toLocaleString() || 0}/night
                                            </Typography>
                                        </CardContent>

                                        <CardActions sx={{ p: 3, pt: 0, justifyContent: 'space-between' }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <AttachMoney sx={{ fontSize: 16, color: 'text.secondary' }} />
                                                <Typography variant="body2" color="text.secondary">
                                                    {checkInDate && checkOutDate ? `${calculateNights()} night${calculateNights() !== 1 ? 's' : ''}` : 'Select dates'}
                                                </Typography>
                                            </Box>
                                            <Button
                                                variant="contained"
                                                startIcon={<Add />}
                                                onClick={() => handleQuickBook(room)}
                                                disabled={!checkInDate || !checkOutDate}
                                                sx={{
                                                    background: 'linear-gradient(135deg, var(--luxury-primary) 0%, var(--luxury-secondary) 100%)',
                                                    borderRadius: 2,
                                                    '&:hover': {
                                                        background: 'linear-gradient(135deg, var(--luxury-secondary) 0%, var(--luxury-primary) 100%)',
                                                    },
                                                    '&:disabled': {
                                                        background: theme.palette.action.disabledBackground,
                                                    }
                                                }}
                                            >
                                                Book Now
                                            </Button>
                                        </CardActions>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    )}

                    {rooms.filter(room => room.capacity >= guests).length === 0 && !roomsLoading && (
                        <Paper
                            sx={{
                                p: 6,
                                textAlign: 'center',
                                backdropFilter: 'blur(10px)',
                                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                                borderRadius: 3,
                            }}
                        >
                            <Hotel sx={{ fontSize: 80, color: 'text.disabled', mb: 3, opacity: 0.5 }} />
                            <Typography variant="h6" color="text.secondary" gutterBottom sx={{ fontWeight: 600 }}>
                                No rooms available
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 4, maxWidth: 400, mx: 'auto' }}>
                                Try adjusting your dates or number of guests to find available rooms.
                            </Typography>
                        </Paper>
                    )}
                </Box>
            </CollapsibleSection>

            {/* Booking Confirmation Dialog */}
            <Dialog
                open={bookingDialog.open}
                onClose={() => setBookingDialog({ open: false, room: null, success: false })}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    sx: {
                        backdropFilter: 'blur(20px)',
                        border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                        borderRadius: 3,
                    }
                }}
            >
                <DialogTitle sx={{
                    textAlign: 'center',
                     color: theme.palette.primary.main,
                    fontWeight: 700,
                    fontSize: '1.5rem'
                }}>
                    {bookingDialog.error ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                            <Error sx={{ fontSize: 32 }} />
                            Booking Failed
                        </Box>
                    ) : bookingDialog.success ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                            <CheckCircle sx={{ fontSize: 32 }} />
                            Booking Confirmed!
                        </Box>
                    ) : (
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                            <Hotel sx={{ fontSize: 32 }} />
                            Confirm Your Booking
                        </Box>
                    )}
                </DialogTitle>

                <DialogContent sx={{ p: 4 }}>
                    {bookingDialog.room && (
                        <Box>
                            {/* Booking Details */}
                            <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', fontWeight: 600 }}>
                                Booking Details
                            </Typography>
                            <Paper sx={{
                                p: 3,
                                mb: 3,
                                background: alpha(theme.palette.background.paper, 0.5),
                                border: `1px solid ${alpha(theme.palette.divider, 0.3)}`
                            }}>
                                <Grid container spacing={2}>
                                    <Grid item xs={12} sm={6}>
                                        <Typography variant="body2" color="text.secondary">Room Type</Typography>
                                        <Typography variant="body1" fontWeight={500}>
                                            {bookingDialog.room.room_type} - Room {bookingDialog.room.room_no}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <Typography variant="body2" color="text.secondary">Capacity</Typography>
                                        <Typography variant="body1" fontWeight={500}>
                                            {bookingDialog.room.capacity} guests
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <Typography variant="body2" color="text.secondary">Check-in Date</Typography>
                                        <Typography variant="body1" fontWeight={500}>
                                            {new Date(checkInDate).toLocaleDateString()}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <Typography variant="body2" color="text.secondary">Check-out Date</Typography>
                                        <Typography variant="body1" fontWeight={500}>
                                            {new Date(checkOutDate).toLocaleDateString()}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <Typography variant="body2" color="text.secondary">Number of Guests</Typography>
                                        <Typography variant="body1" fontWeight={500}>{guests}</Typography>
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <Typography variant="body2" color="text.secondary">Number of Nights</Typography>
                                        <Typography variant="body1" fontWeight={500}>{calculateNights()}</Typography>
                                    </Grid>
                                </Grid>
                            </Paper>

                            {/* Pricing */}
                            <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', fontWeight: 600 }}>
                                Pricing Summary
                            </Typography>
                            <Paper sx={{
                                p: 3,
                                background: alpha(theme.palette.background.paper, 0.5),
                                border: `1px solid ${alpha(theme.palette.divider, 0.3)}`
                            }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                    <Typography variant="body1">
                                        LKR {bookingDialog.room.base_rate.toLocaleString()} × {calculateNights()} nights
                                    </Typography>
                                    <Typography variant="body1" fontWeight={500}>
                                        LKR {(bookingDialog.room.base_rate * calculateNights()).toLocaleString()}
                                    </Typography>
                                </Box>
                                <Divider sx={{ my: 2 }} />
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Typography variant="h5" fontWeight={700} color="primary.main">
                                        Total Amount
                                    </Typography>
                                    <Typography variant="h5" fontWeight={700} color="primary.main">
                                        LKR {(bookingDialog.room.base_rate * calculateNights()).toLocaleString()}
                                    </Typography>
                                </Box>
                            </Paper>

                            {bookingDialog.error && (
                                <Alert severity="error" sx={{ mt: 3 }}>
                                    Failed to create booking. Please try again or contact support.
                                </Alert>
                            )}

                            {bookingDialog.success && (
                                <Alert severity="success" sx={{ mt: 3 }}>
                                    Your booking has been confirmed successfully! You will be redirected to your reservations.
                                </Alert>
                            )}
                        </Box>
                    )}
                </DialogContent>

                <DialogActions sx={{ p: 3, pt: 0, justifyContent: 'space-between' }}>
                    <Button
                        onClick={() => setBookingDialog({ open: false, room: null, success: false, error: false })}
                        variant="outlined"
                        startIcon={<Clear />}
                        sx={{
                            borderColor: theme.palette.text.secondary,
                            color: theme.palette.text.secondary,
                            '&:hover': {
                                borderColor: theme.palette.text.primary,
                                color: theme.palette.text.primary,
                            }
                        }}
                    >
                        {bookingDialog.success || bookingDialog.error ? 'Close' : 'Cancel'}
                    </Button>

                    <Box sx={{ display: 'flex', gap: 2 }}>
                        {bookingDialog.success ? (
                            <>
                                <Button
                                    variant="outlined"
                                    startIcon={<Print />}
                                    onClick={() => window.print()}
                                    sx={{
                                        borderColor: theme.palette.primary.main,
                                        color: theme.palette.primary.main,
                                        '&:hover': {
                                            borderColor: theme.palette.primary.dark,
                                            color: theme.palette.primary.dark,
                                        }
                                    }}
                                >
                                    Print Receipt
                                </Button>
                                <Button
                                    variant="contained"
                                    onClick={() => {
                                        setBookingDialog({ open: false, room: null, success: false });
                                        navigate(ROUTES.CUSTOMER_RESERVATIONS);
                                    }}
                                    sx={{
                                        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                                        '&:hover': {
                                            background: `linear-gradient(135deg, ${theme.palette.secondary.main} 0%, ${theme.palette.primary.main} 100%)`,
                                        }
                                    }}
                                >
                                    View My Reservations
                                </Button>
                            </>
                        ) : (
                            <Button
                                variant="contained"
                                onClick={async () => {
                                    if (!user || !bookingDialog.room) return;

                                    const nights = calculateNights();
                                    const reservationData = {
                                        user: user._id,
                                        customer: user.customerId || user._id,
                                        check_in_date: checkInDate,
                                        check_out_date: checkOutDate,
                                        guests: parseInt(guests, 10),
                                        rooms: [bookingDialog.room._id],
                                        status: 'PENDING',
                                        total_amount: bookingDialog.room.base_rate * nights,
                                        special_requests: '',
                                    };

                                    try {
                                        const result = await dispatch(createReservation(reservationData)).unwrap();
                                        if (result && result.success) {
                                            setBookingDialog(prev => ({ ...prev, success: true }));

                                            // Reset form and refresh rooms after a delay
                                            setTimeout(() => {
                                                setCheckInDate(getDefaultCheckInDate());
                                                setCheckOutDate(getDefaultCheckOutDate());
                                                setGuests(1);
                                                dispatch(fetchRooms());
                                            }, 2000);
                                        }
                                    } catch (error) {
                                        console.error('Failed to create reservation:', error);
                                        // Show error dialog instead of closing
                                        setBookingDialog(prev => ({ ...prev, success: false, error: true }));
                                    }
                                }}
                                disabled={reservationLoading || bookingDialog.success}
                                startIcon={reservationLoading ? <CircularProgress size={16} /> : <CheckCircle />}
                                sx={{
                                    background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                                    '&:hover': {
                                        background: `linear-gradient(135deg, ${theme.palette.secondary.main} 0%, ${theme.palette.primary.main} 100%)`,
                                    }
                                }}
                            >
                                {reservationLoading ? 'Processing...' : 'Confirm Booking'}
                            </Button>
                        )}
                    </Box>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default BookRoom;