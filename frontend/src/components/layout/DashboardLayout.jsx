import { useState, useCallback, useMemo, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  useTheme,
  useMediaQuery,
  Chip,
  Badge,
  alpha,
  Stack,
  Tooltip,
  Fab,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Logout as LogoutIcon,
  Brightness4,
  Brightness7,
  ChevronLeft,
  Person as PersonIcon,
  Notifications as NotificationsIcon,
  Settings as SettingsIcon,
  Dashboard as DashboardIcon,
  KeyboardArrowUp,
  Hotel,
} from '@mui/icons-material';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import { useRoleNavigation } from '../../hooks/useRoleNavigation';
import NotificationPanel from '../common/NotificationPanel';

const DRAWER_WIDTH = 280;

const DashboardLayout = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);

  const { user, logout, getUserFullName } = useAuthStore();
  const { mode, toggleTheme } = useThemeStore();
  const menuItems = useRoleNavigation(user?.role);

  // Memoized handlers for performance
  const handleDrawerToggle = useCallback(() => setMobileOpen(!mobileOpen), [mobileOpen]);
  const handleProfileMenuOpen = useCallback((event) => setAnchorEl(event.currentTarget), []);
  const handleProfileMenuClose = useCallback(() => setAnchorEl(null), []);
  const handleLogout = useCallback(() => {
    handleProfileMenuClose();
    logout();
    navigate('/login');
  }, [logout, navigate]);

  const handleNavigation = useCallback((path) => {
    navigate(path);
    if (isMobile) setMobileOpen(false);
  }, [navigate, isMobile]);

  const isActivePath = useCallback((path) => location.pathname === path, [location.pathname]);

  // Scroll to top functionality
  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Handle scroll visibility for scroll-to-top button
  const handleScroll = useCallback(() => {
    setShowScrollTop(window.scrollY > 300);
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  const drawer = (
    <Box sx={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: theme.palette.mode === 'dark'
        ? 'linear-gradient(195deg, #1a1a1a 0%, #2d2d2d 50%, #1a1a1a 100%)'
        : 'linear-gradient(195deg, #ffffff 0%, #f8fafc 50%, #ffffff 100%)',
      borderRight: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
      boxShadow: theme.palette.mode === 'dark'
        ? '4px 0 20px rgba(0,0,0,0.3)'
        : '4px 0 20px rgba(0,0,0,0.08)',
    }}>
      {/* Header */}
      <Box sx={{ p: 3, pb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Box sx={{
            width: 44,
            height: 44,
            borderRadius: 2,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 20px rgba(102, 126, 234, 0.3)',
          }}>
            <Hotel sx={{ color: 'white', fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant="h6" noWrap sx={{
              fontWeight: 700,
              fontSize: '1.4rem',
              background: theme.palette.mode === 'dark'
                ? 'linear-gradient(135deg, #fff 30%, #a0a0a0 100%)'
                : 'linear-gradient(135deg, #333 30%, #666 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
            }}>
              KHRMS
            </Typography>
            <Typography variant="caption" sx={{
              opacity: 0.7,
              fontSize: '0.7rem',
              fontWeight: 500,
              letterSpacing: '0.5px'
            }}>
              Kingz Hotel System
            </Typography>
          </Box>
        </Box>
        {isMobile && (
          <IconButton
            onClick={handleDrawerToggle}
            size="small"
            sx={{
              color: 'text.secondary',
              bgcolor: alpha(theme.palette.primary.main, 0.05),
              '&:hover': {
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                transform: 'translateX(-2px)'
              },
              transition: 'all 0.2s ease'
            }}
          >
            <ChevronLeft />
          </IconButton>
        )}
      </Box>

      {/* User Info */}
      <Box sx={{
        p: 2.5,
        mx: 2,
        mt: 1,
        mb: 2,
        borderRadius: 3,
        background: theme.palette.mode === 'dark'
          ? 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)'
          : 'linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.02) 100%)',
        backdropFilter: 'blur(10px)',
        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            sx={{
              width: 48,
              height: 48,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              fontWeight: 600,
              boxShadow: '0 6px 16px rgba(102, 126, 234, 0.3)',
              border: `2px solid ${alpha('#fff', 0.2)}`,
            }}
          >
            {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" noWrap fontWeight={600} fontSize="0.95rem">
              {getUserFullName()}
            </Typography>
            <Chip
              label={user?.role}
              size="small"
              sx={{
                height: 20,
                fontSize: '0.6rem',
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                color: theme.palette.primary.main,
                mt: 0.5,
                fontWeight: 600,
                border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
              }}
            />
          </Box>
        </Box>
      </Box>

      {/* Navigation */}
      <Box sx={{ flex: 1, py: 1, px: 2 }}>
        <List sx={{ py: 1 }}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActivePath(item.path);

            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => handleNavigation(item.path)}
                  selected={active}
                  sx={{
                    borderRadius: 2,
                    py: 1.25,
                    px: 2,
                    mb: 0.5,
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    border: active ? `1px solid ${alpha(theme.palette.primary.main, 0.2)}` : '1px solid transparent',
                    background: active
                      ? theme.palette.mode === 'dark'
                        ? 'linear-gradient(135deg, rgba(102, 126, 234, 0.15) 0%, rgba(118, 75, 162, 0.1) 100%)'
                        : 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.05) 100%)'
                      : 'transparent',
                    '&:hover': {
                      background: theme.palette.mode === 'dark'
                        ? 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.05) 100%)'
                        : 'linear-gradient(135deg, rgba(102, 126, 234, 0.08) 0%, rgba(118, 75, 162, 0.03) 100%)',
                      transform: 'translateX(8px)',
                      border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                    },
                    '&.Mui-selected': {
                      background: theme.palette.mode === 'dark'
                        ? 'linear-gradient(135deg, rgba(102, 126, 234, 0.2) 0%, rgba(118, 75, 162, 0.15) 100%)'
                        : 'linear-gradient(135deg, rgba(102, 126, 234, 0.12) 0%, rgba(118, 75, 162, 0.08) 100%)',
                      '&:hover': {
                        background: theme.palette.mode === 'dark'
                          ? 'linear-gradient(135deg, rgba(102, 126, 234, 0.25) 0%, rgba(118, 75, 162, 0.2) 100%)'
                          : 'linear-gradient(135deg, rgba(102, 126, 234, 0.15) 0%, rgba(118, 75, 162, 0.1) 100%)',
                      },
                      '& .MuiListItemIcon-root': {
                        color: theme.palette.primary.main,
                      },
                    },
                  }}
                >
                  <ListItemIcon sx={{
                    minWidth: 40,
                    color: active ? theme.palette.primary.main : theme.palette.text.secondary,
                  }}>
                    <Icon />
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      fontSize: '0.9rem',
                      fontWeight: active ? 600 : 500,
                      color: active ? theme.palette.primary.main : theme.palette.text.primary,
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* Footer */}
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="caption" sx={{
          opacity: 0.5,
          fontSize: '0.65rem',
          fontWeight: 500,
          letterSpacing: '0.3px'
        }}>
          copyright @ 2023 KHRMS. All rights reserved.
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{
      display: 'flex',
      minHeight: '100vh',
      background: theme.palette.mode === 'dark'
        ? 'radial-gradient(circle at top left, #2d3748 0%, #1a202c 50%, #0f1419 100%)'
        : 'radial-gradient(circle at top left, #f7fafc 0%, #edf2f7 50%, #e2e8f0 100%)',
      overflow: 'hidden',
    }}>
      {/* AppBar */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          maxWidth: { md: `calc(100vw - 55px - ${DRAWER_WIDTH}px)` },
          mx: { md: '30px' },
          ml: { md: `calc( 50px + ${DRAWER_WIDTH}px)` },
          background: theme.palette.mode === 'dark'
            ? alpha(theme.palette.background.paper, 0.7)
            : alpha(theme.palette.background.paper, 0.8),
          backdropFilter: 'blur(20px)',
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          color: theme.palette.text.primary,
          backgroundImage: 'none',
          borderRadius: 3,
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          mt: 1

        }}
      >
        <Toolbar sx={{
          justifyContent: 'space-between',
          px: { xs: 2, md: 3 },
          minHeight: '72px !important',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton
              color="inherit"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{
                mr: 1,
                display: { md: 'none' },
                bgcolor: alpha(theme.palette.primary.main, 0.05),
                '&:hover': {
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  transform: 'scale(1.05)',
                },
                transition: 'all 0.2s ease',
              }}
            >
              <MenuIcon />
            </IconButton>

            <Typography
              variant="h6"
              noWrap
              component="div"
              sx={{
                fontWeight: 700,
                fontSize: '1.5rem',
                background: theme.palette.mode === 'dark'
                  ? 'linear-gradient(135deg, #fff 30%, #a0a0a0 100%)'
                  : 'linear-gradient(135deg, #333 30%, #666 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                color: 'transparent',
                letterSpacing: '-0.5px',
              }}
            >
              {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)} Dashboard
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <IconButton
              color="inherit"
              onClick={toggleTheme}
              sx={{
                bgcolor: alpha(theme.palette.primary.main, 0.05),
                '&:hover': {
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  transform: 'scale(1.05)',
                },
                transition: 'all 0.2s ease',
              }}
            >
              {mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
            </IconButton>

            <IconButton
              onClick={handleProfileMenuOpen}
              sx={{
                ml: 1,
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'scale(1.1)',
                }
              }}
            >
              <Avatar
                sx={{
                  width: 40,
                  height: 40,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  fontWeight: 600,
                  boxShadow: '0 6px 16px rgba(102, 126, 234, 0.3)',
                  border: `2px solid ${alpha(theme.palette.background.paper, 0.8)}`,
                }}
              >
                {user?.firstName?.charAt(0)}
              </Avatar>
            </IconButton>
          </Box>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleProfileMenuClose}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            PaperProps={{
              elevation: 8,
              sx: {
                mt: 1.5,
                minWidth: 200,
                borderRadius: 3,
                overflow: 'visible',
                background: theme.palette.background.paper,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                '&:before': {
                  content: '""',
                  display: 'block',
                  position: 'absolute',
                  top: 0,
                  right: 14,
                  width: 12,
                  height: 12,
                  bgcolor: 'background.paper',
                  transform: 'translateY(-50%) rotate(45deg)',
                  zIndex: 0,
                  borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                  borderLeft: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                }
              }
            }}
          >
            <Box sx={{ px: 2, py: 1.5, minWidth: 200 }}>
              <Typography variant="subtitle2" fontWeight={600}>{getUserFullName()}</Typography>
              <Typography variant="caption" color="text.secondary">{user?.email}</Typography>
            </Box>
            <Divider sx={{ my: 1 }} />
            <MenuItem
              onClick={() => { navigate('/profile'); handleProfileMenuClose(); }}
              sx={{ py: 1.2, borderRadius: 1 }}
            >
              <ListItemIcon><PersonIcon fontSize="small" /></ListItemIcon>
              My Profile
            </MenuItem>
            <MenuItem
              onClick={handleProfileMenuClose}
              sx={{ py: 1.2, borderRadius: 1 }}
            >
              <ListItemIcon><SettingsIcon fontSize="small" /></ListItemIcon>
              Settings
            </MenuItem>
            <Divider sx={{ my: 1 }} />
            <MenuItem
              onClick={handleLogout}
              sx={{ py: 1.2, borderRadius: 1, color: theme.palette.error.main }}
            >
              <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Drawer */}
      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: DRAWER_WIDTH,
            }
          }}
        >
          {drawer}
        </Drawer>

        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: DRAWER_WIDTH,
              border: 'none',
            }
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, md: 3 },
          maxWidth: { md: `calc(100vw - ${DRAWER_WIDTH}px - 10px)` },
          minWidth: { md: `calc(100vw - ${DRAWER_WIDTH}px - 5px)` },
          mt: '65px',
          maxHeight: 'calc(100vh - 90px)',
          position: 'relative',
        }}
      >
        <Box sx={{
          borderRadius: 3,
          background: theme.palette.mode === 'dark'
            ? alpha(theme.palette.background.paper, 0.7)
            : alpha(theme.palette.background.paper, 0.8),
          backdropFilter: 'blur(20px)',
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          minHeight: 'calc(100vh - 100px)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
          overflow: 'hidden',
        }}>
          <Stack>
            <NotificationPanel isOpened={setShowNotificationPanel} />
            {!showNotificationPanel && <Outlet />}
          </Stack>
        </Box>

        {/* Scroll to Top Button */}
        {showScrollTop && (
          <Tooltip title="Scroll to top" placement="left">
            <Fab
              color="primary"
              size="small"
              onClick={scrollToTop}
              sx={{
                position: 'fixed',
                bottom: 16,
                right: 16,
                zIndex: 1000,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
                },
              }}
              aria-label="Scroll to top"
            >
              <KeyboardArrowUp />
            </Fab>
          </Tooltip>
        )}
      </Box>
    </Box>
  );
};

export default DashboardLayout;