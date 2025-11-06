import { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  IconButton,
  Collapse,
  Alert,
  useTheme,
  alpha,
  Badge,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  CircularProgress,
} from '@mui/material';
import {
  Notifications,
  ExpandMore,
  ExpandLess,
  Warning,
  Info,
  CheckCircle,
  Error,
  ArrowForward,
  Delete,
  DoneAll,
  Refresh,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useAuthStore } from '../../store/authStore';
import { fetchReservationsByStatus } from '../../store/slices/reservationSlice';
import { fetchRooms } from '../../store/slices/roomSlice';
import {
  fetchNotifications,
  fetchUnreadCount,
  markAsRead,
  markBulkAsRead,
  deleteNotification,
  addRealTimeNotification,
  updateUnreadCount
} from '../../store/slices/notificationSlice';
import socketService from '../../services/socketService';

const NotificationPanel = (props) => {
  const theme = useTheme();
  const {isOpened} = props;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [expanded, setExpanded] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showFullScreen, setShowFullScreen] = useState(false);

  const { items: reservations } = useSelector((state) => state.reservations);
  const { items: rooms } = useSelector((state) => state.rooms);
  const {
    items: dbNotifications,
    unreadCount,
    loading: notificationsLoading
  } = useSelector((state) => state.notifications);

  useEffect(() => {
    dispatch(fetchReservationsByStatus('CONFIRMED'));
    dispatch(fetchRooms());
    dispatch(fetchNotifications({ limit: 5 })); // Load recent notifications
    dispatch(fetchUnreadCount());

    // Only connect to WebSocket if user is authenticated
    const { isAuthenticated } = useAuthStore.getState();
    if (isAuthenticated) {
      socketService.connect();

      // Listen for real-time notifications
      const handleNewNotification = (data) => {
        dispatch(addRealTimeNotification(data.notification));
        dispatch(updateUnreadCount(data.unreadCount));
      };

      socketService.onNotification(handleNewNotification);

      return () => {
        socketService.offNotification(handleNewNotification);
      };
    }
  }, [dispatch]);

  useEffect(() => {
    generateNotifications();
  }, [reservations, rooms]);

  const generateNotifications = () => {
    const newNotifications = [];

    // Today's check-ins
    const today = new Date().toISOString().split('T')[0];
    const todayCheckIns = Array.isArray(reservations) ? reservations.filter(r => {
      const checkInDate = r.checkInDate?.split('T')[0];
      return checkInDate === today && r.status === 'CONFIRMED';
    }) : [];

    if (todayCheckIns.length > 0) {
      newNotifications.push({
        id: 'checkins',
        type: 'info',
        title: 'Today\'s Check-ins',
        message: `${todayCheckIns.length} guest(s) scheduled to check-in today`,
        action: 'View Check-ins',
        route: '/clerk/checkin',
        priority: 'high',
      });
    }

    // Today's check-outs
    const todayCheckOuts = Array.isArray(reservations) ? reservations.filter(r => {
      const checkOutDate = r.checkOutDate?.split('T')[0];
      return checkOutDate === today && r.status === 'CHECKED_IN';
    }) : [];

    if (todayCheckOuts.length > 0) {
      newNotifications.push({
        id: 'checkouts',
        type: 'warning',
        title: 'Today\'s Check-outs',
        message: `${todayCheckOuts.length} guest(s) scheduled to check-out today`,
        action: 'View Check-outs',
        route: '/clerk/checkout',
        priority: 'high',
      });
    }

    // Unavailable rooms
    const unavailableRooms = Array.isArray(rooms) ? rooms.filter(r => !r.availability_status) : [];
    if (unavailableRooms.length > 0) {
      newNotifications.push({
        id: 'maintenance',
        type: 'warning',
        title: 'Room Maintenance',
        message: `${unavailableRooms.length} room(s) currently unavailable`,
        action: 'View Rooms',
        route: '/admin/rooms',
        priority: 'medium',
      });
    }

    // Pending reservations (older than 24 hours)
    const pendingReservations = Array.isArray(reservations) ? reservations.filter(r => {
      if (r.status !== 'PENDING') return false;
      const createdAt = new Date(r.createdAt || r.created_at);
      const now = new Date();
      const hoursDiff = (now - createdAt) / (1000 * 60 * 60);
      return hoursDiff > 24;
    }) : [];

    if (pendingReservations.length > 0) {
      newNotifications.push({
        id: 'pending',
        type: 'info',
        title: 'Pending Reservations',
        message: `${pendingReservations.length} reservation(s) pending for more than 24 hours`,
        action: 'View Reservations',
        route: '/admin/reservations',
        priority: 'medium',
      });
    }

    // Low occupancy alert (less than 50% occupancy)
    const totalRooms = Array.isArray(rooms) ? rooms.length : 0;
    const occupiedRooms = Array.isArray(rooms) ? rooms.filter(r => !r.availability_status).length : 0;
    const occupancyRate = totalRooms > 0 ? (occupiedRooms / totalRooms) * 100 : 0;

    if (occupancyRate < 50 && totalRooms > 0) {
      newNotifications.push({
        id: 'occupancy',
        type: 'warning',
        title: 'Low Occupancy Alert',
        message: `Current occupancy is ${occupancyRate.toFixed(1)}% (${occupiedRooms}/${totalRooms} rooms)`,
        action: 'View Reports',
        route: '/manager/reports',
        priority: 'low',
      });
    }

    setNotifications(newNotifications);
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'error':
        return <Error color="error" />;
      case 'warning':
        return <Warning color="warning" />;
      case 'success':
        return <CheckCircle color="success" />;
      default:
        return <Info color="info" />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'info';
      default:
        return 'default';
    }
  };

  const handleAction = (route) => {
    navigate(route);
  };

  const handleMarkAsRead = async (id) => {
    await dispatch(markAsRead(id));
  };

  const handleMarkAllAsRead = async () => {
    const unreadIds = dbNotifications.filter(n => !n.isRead).map(n => n._id);
    if (unreadIds.length > 0) {
      await dispatch(markBulkAsRead(unreadIds));
    }
  };

  const handleDeleteNotification = async (id) => {
    await dispatch(deleteNotification(id));
  };

  const handleRefresh = () => {
    dispatch(fetchNotifications({ limit: 5 }));
    dispatch(fetchUnreadCount());
  };

  const handleShowAll = () => {
    setShowFullScreen(true);
    dispatch(fetchNotifications()); // Load all notifications
  };

  const highPriorityCount = notifications.filter(n => n.priority === 'high').length;

  return (
    <>
      <Card
        elevation={0}
        sx={{
          height:expanded && '89vh' ,
          background: theme.palette.mode === 'dark'
            ? `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.8)} 0%, ${alpha(theme.palette.background.paper, 0.6)} 100%)`
            : `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.9)} 0%, ${alpha(theme.palette.background.paper, 0.7)} 100%)`,
          backdropFilter: 'blur(20px)',
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          borderRadius: 3,
          mb: 3,
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1,height:10 ,mt:1}}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Badge badgeContent={unreadCount} color="error" max={99}>
                <Notifications color="primary" />
              </Badge>
              <Typography variant="h6" fontWeight={600}>
                Notifications
              </Typography>
              {highPriorityCount > 0 && (
                <Chip
                  label={highPriorityCount}
                  color="error"
                  size="small"
                  sx={{ fontWeight: 'bold' }}
                />
              )}
            </Box>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <IconButton
                onClick={handleRefresh}
                size="small"
                disabled={notificationsLoading}
              >
                {notificationsLoading ? <CircularProgress size={16} /> : <Refresh />}
              </IconButton>
              <IconButton
                onClick={() => { setExpanded(!expanded), isOpened(!expanded) }}
                size="small"
              >
                {expanded ? <ExpandLess /> : <ExpandMore />}
              </IconButton>
            </Box>
          </Box>

          <Collapse in={expanded}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {/* Action buttons */}
              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'space-between' }}>
                <Button
                  size="small"
                  onClick={handleMarkAllAsRead}
                  disabled={unreadCount === 0}
                  startIcon={<DoneAll />}
                >
                  Mark All Read
                </Button>
                <Button
                  size="small"
                  onClick={handleShowAll}
                  startIcon={<Notifications />}
                >
                  View All
                </Button>
              </Box>

              {/* Generated notifications */}
              {notifications.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                    System Alerts
                  </Typography>
                  {notifications.slice(0, 3).map((notification) => (
                    <Alert
                      key={notification.id}
                      severity={notification.type}
                      sx={{
                        mb: 1,
                        '& .MuiAlert-message': {
                          width: '100%',
                        },
                      }}
                      action={
                        <Button
                          size="small"
                          endIcon={<ArrowForward />}
                          onClick={() => handleAction(notification.route)}
                          sx={{ whiteSpace: 'nowrap' }}
                        >
                          {notification.action}
                        </Button>
                      }
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        {getNotificationIcon(notification.type)}
                        <Typography variant="subtitle2" fontWeight={600}>
                          {notification.title}
                        </Typography>
                        <Chip
                          label={notification.priority}
                          size="small"
                          color={getPriorityColor(notification.priority)}
                          variant="outlined"
                        />
                      </Box>
                      <Typography variant="body2">
                        {notification.message}
                      </Typography>
                    </Alert>
                  ))}
                </Box>
              )}

              {/* Database notifications */}
              {dbNotifications.length > 0 && (
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                    Recent Notifications ({dbNotifications.length})
                  </Typography>
                  <List dense>
                    {dbNotifications.slice(0, 5).map((notification) => (
                      <ListItem key={notification._id} sx={{ px: 0 }}>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              {getNotificationIcon(notification.type)}
                              <Typography variant="body2" fontWeight={notification.isRead ? 400 : 600}>
                                {notification.title}
                              </Typography>
                              {!notification.isRead && (
                                <Chip label="New" size="small" color="primary" />
                              )}
                            </Box>
                          }
                          secondary={
                            <Typography variant="caption" color="text.secondary">
                              {notification.message}
                            </Typography>
                          }
                        />
                        <ListItemSecondaryAction>
                          {!notification.isRead && (
                            <IconButton
                              size="small"
                              onClick={() => handleMarkAsRead(notification._id)}
                            >
                              <CheckCircle fontSize="small" />
                            </IconButton>
                          )}
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteNotification(notification._id)}
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </ListItemSecondaryAction>
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}

              {notifications.length === 0 && dbNotifications.length === 0 && (
                <Alert severity="info">
                  No notifications at this time.
                </Alert>
              )}
            </Box>
          </Collapse>
        </CardContent>
      </Card>

      {/* Full Screen Notifications Overlay */}
      {showFullScreen && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '83vw',
            height: '50vh',
            bgcolor: theme.palette.mode === 'dark'
              ? 'rgba(0, 0, 0, 0.9)'
              : 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'start',
            justifyContent: 'start',
          }}
        >
          <Box
            sx={{
              width: '100%',
              minWidth: '700px',
              p: 3,
              minHeight: '89vh',
              bgcolor: theme.palette.background.paper,
              borderRadius: 3,
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Header */}
            <Box
              sx={{
                p: 3,
                borderBottom: `1px solid ${theme.palette.divider}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Typography variant="h5" fontWeight={600}>
                All Notifications
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  size="small"
                  onClick={handleMarkAllAsRead}
                  disabled={unreadCount === 0}
                  startIcon={<DoneAll />}
                >
                  Mark All Read
                </Button>
                <Button
                  size="small"
                  onClick={handleRefresh}
                  startIcon={<Refresh />}
                  disabled={notificationsLoading}
                >
                  Refresh
                </Button>
                <Button
                  size="small"
                  onClick={() => setShowFullScreen(false)}
                  variant="outlined"
                >
                  Close
                </Button>
              </Box>
            </Box>

            {/* Content */}
            <Box sx={{ flex: 1, overflow: 'auto', p: 0 }}>
              <List>
                {dbNotifications.map((notification) => (
                  <div key={notification._id}>
                    <ListItem sx={{ px: 3, py: 2 }}>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            {getNotificationIcon(notification.type)}
                            <Typography variant="h6" fontWeight={notification.isRead ? 400 : 600}>
                              {notification.title}
                            </Typography>
                            {!notification.isRead && (
                              <Chip label="New" size="small" color="primary" />
                            )}
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
                              {notification.message}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(notification.createdAt).toLocaleString()}
                            </Typography>
                          </Box>
                        }
                      />
                      <ListItemSecondaryAction>
                        {!notification.isRead && (
                          <IconButton
                            size="small"
                            onClick={() => handleMarkAsRead(notification._id)}
                          >
                            <CheckCircle fontSize="small" />
                          </IconButton>
                        )}
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteNotification(notification._id)}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                    <Divider />
                  </div>
                ))}
                {dbNotifications.length === 0 && (
                  <ListItem sx={{ px: 3, py: 4 }}>
                    <ListItemText
                      primary={
                        <Typography variant="h6" color="text.secondary" align="center">
                          No notifications found
                        </Typography>
                      }
                    />
                  </ListItem>
                )}
              </List>
            </Box>
          </Box>
        </Box>
      )}
    </>
  );
};

export default NotificationPanel;
