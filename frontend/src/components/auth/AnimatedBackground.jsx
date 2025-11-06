import { Box } from '@mui/material';
import { useTheme } from '@mui/material/styles';

const AnimatedBackground = ({ children }) => {
  const theme = useTheme();

  return (
    <Box
      role="main"
      aria-label="Authentication page with animated background"
      sx={{
        minHeight: '100vh',
        height: '100vh',
        overflow: 'hidden',
        position: 'relative',
        background: theme.palette.mode === 'dark'
          ? 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)'
          : 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
        animation: theme.palette.mode === 'dark'
          ? 'backgroundMorphDark 45s ease-in-out infinite'
          : 'backgroundMorphLight 45s ease-in-out infinite',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 2,
        transition: 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: theme.palette.mode === 'dark'
            ? 'radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.3) 0%, transparent 50%)'
            : 'radial-gradient(circle at 20% 80%, rgba(255, 255, 255, 0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.2) 0%, transparent 50%)',
          pointerEvents: 'none',
          animation: theme.palette.mode === 'dark' ? 'auroraGlowDark 30s ease-in-out infinite' : 'auroraGlowLight 30s ease-in-out infinite',
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `url("data:image/svg+xml,%3Csvg width='200' height='200' viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='stars' width='200' height='200' patternUnits='userSpaceOnUse'%3E%3Ccircle cx='50' cy='50' r='1' fill='%23ffffff' opacity='0.6'/%3E%3Ccircle cx='150' cy='30' r='0.8' fill='%23ffffff' opacity='0.4'/%3E%3Ccircle cx='80' cy='120' r='0.6' fill='%23ffffff' opacity='0.5'/%3E%3Ccircle cx='170' cy='80' r='0.9' fill='%23ffffff' opacity='0.3'/%3E%3Ccircle cx='20' cy='160' r='0.7' fill='%23ffffff' opacity='0.4'/%3E%3Ccircle cx='120' cy='180' r='0.5' fill='%23ffffff' opacity='0.6'/%3E%3Ccircle cx='190' cy='140' r='0.8' fill='%23ffffff' opacity='0.5'/%3E%3Ccircle cx='60' cy='90' r='0.6' fill='%23ffffff' opacity='0.3'/%3E%3Ccircle cx='100' cy='70' r='0.4' fill='%23ffffff' opacity='0.7'/%3E%3Ccircle cx='140' cy='110' r='0.5' fill='%23ffffff' opacity='0.5'/%3E%3Ccircle cx='30' cy='130' r='0.3' fill='%23ffffff' opacity='0.8'/%3E%3Ccircle cx='180' cy='50' r='0.6' fill='%23ffffff' opacity='0.4'/%3E%3Ccircle cx='70' cy='170' r='0.4' fill='%23ffffff' opacity='0.6'/%3E%3Ccircle cx='160' cy='90' r='0.5' fill='%23ffffff' opacity='0.5'/%3E%3Ccircle cx='40' cy='40' r='0.3' fill='%23ffffff' opacity='0.7'/%3E%3Ccircle cx='130' cy='150' r='0.4' fill='%23ffffff' opacity='0.6'/%3E%3Ccircle cx='90' cy='20' r='0.5' fill='%23ffffff' opacity='0.4'/%3E%3Ccircle cx='110' cy='190' r='0.3' fill='%23ffffff' opacity='0.8'/%3E%3Ccircle cx='10' cy='80' r='0.4' fill='%23ffffff' opacity='0.6'/%3E%3Ccircle cx='200' cy='120' r='0.5' fill='%23ffffff' opacity='0.5'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23stars)'/%3E%3C/svg%3E")`,
          pointerEvents: 'none',
          animation: 'starTwinkle 25s ease-in-out infinite',
        },
        /* Floating Particles */
        '& .floating-particle-1': {
          position: 'absolute',
          top: '20%',
          left: '10%',
          width: '4px',
          height: '4px',
          background: 'radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.2) 100%)',
          borderRadius: '50%',
          animation: 'floatParticle1 20s ease-in-out infinite',
          pointerEvents: 'none',
        },
        '& .floating-particle-2': {
          position: 'absolute',
          top: '60%',
          right: '15%',
          width: '6px',
          height: '6px',
          background: 'radial-gradient(circle, rgba(138,43,226,0.6) 0%, rgba(138,43,226,0.1) 100%)',
          borderRadius: '50%',
          animation: 'floatParticle2 25s ease-in-out infinite',
          pointerEvents: 'none',
        },
        '& .floating-particle-3': {
          position: 'absolute',
          top: '40%',
          left: '70%',
          width: '3px',
          height: '3px',
          background: 'radial-gradient(circle, rgba(255,20,147,0.7) 0%, rgba(255,20,147,0.2) 100%)',
          borderRadius: '50%',
          animation: 'floatParticle3 30s ease-in-out infinite',
          pointerEvents: 'none',
        },
        /* Dynamic Particle System */
        '& .dynamic-particle-1': {
          position: 'absolute',
          top: '15%',
          right: '25%',
          width: '2px',
          height: '2px',
          background: theme.palette.mode === 'dark'
            ? 'radial-gradient(circle, rgba(120, 119, 198, 0.9) 0%, rgba(120, 119, 198, 0.3) 100%)'
            : 'radial-gradient(circle, rgba(102, 126, 234, 0.8) 0%, rgba(102, 126, 234, 0.2) 100%)',
          borderRadius: '50%',
          animation: 'particleFloat1 22s ease-in-out infinite',
          pointerEvents: 'none',
        },
        '& .dynamic-particle-2': {
          position: 'absolute',
          top: '75%',
          left: '20%',
          width: '3px',
          height: '3px',
          background: theme.palette.mode === 'dark'
            ? 'radial-gradient(circle, rgba(255, 20, 147, 0.8) 0%, rgba(255, 20, 147, 0.2) 100%)'
            : 'radial-gradient(circle, rgba(118, 75, 162, 0.7) 0%, rgba(118, 75, 162, 0.1) 100%)',
          borderRadius: '50%',
          animation: 'particleFloat2 28s ease-in-out infinite',
          pointerEvents: 'none',
        },
        '& .dynamic-particle-3': {
          position: 'absolute',
          top: '35%',
          right: '8%',
          width: '1.5px',
          height: '1.5px',
          background: theme.palette.mode === 'dark'
            ? 'radial-gradient(circle, rgba(138, 43, 226, 0.9) 0%, rgba(138, 43, 226, 0.4) 100%)'
            : 'radial-gradient(circle, rgba(255, 20, 147, 0.8) 0%, rgba(255, 20, 147, 0.3) 100%)',
          borderRadius: '50%',
          animation: 'particleFloat3 35s ease-in-out infinite',
          pointerEvents: 'none',
        },
        '& .dynamic-particle-4': {
          position: 'absolute',
          top: '85%',
          right: '35%',
          width: '2.5px',
          height: '2.5px',
          background: theme.palette.mode === 'dark'
            ? 'radial-gradient(circle, rgba(25, 25, 112, 0.8) 0%, rgba(25, 25, 112, 0.2) 100%)'
            : 'radial-gradient(circle, rgba(25, 25, 112, 0.7) 0%, rgba(25, 25, 112, 0.1) 100%)',
          borderRadius: '50%',
          animation: 'particleFloat4 26s ease-in-out infinite',
          pointerEvents: 'none',
        },
        '& .dynamic-particle-5': {
          position: 'absolute',
          top: '55%',
          left: '5%',
          width: '1px',
          height: '1px',
          background: theme.palette.mode === 'dark'
            ? 'radial-gradient(circle, rgba(255, 182, 193, 0.9) 0%, rgba(255, 182, 193, 0.3) 100%)'
            : 'radial-gradient(circle, rgba(255, 182, 193, 0.8) 0%, rgba(255, 182, 193, 0.2) 100%)',
          borderRadius: '50%',
          animation: 'particleFloat5 32s ease-in-out infinite',
          pointerEvents: 'none',
        },
      }}
    >
      {/* Galaxy Nebula Layer */}
      <Box className="galaxy-nebula animate-gpu-accelerated animate-will-change" />
      {/* Cosmic Dust Layer */}
      <Box className="cosmic-dust animate-gpu-accelerated animate-will-change" />
      {/* Screen reader description of animations */}
      {children}
    </Box>
  );
};

export default AnimatedBackground;