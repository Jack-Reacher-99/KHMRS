import { Card, CardContent, CardHeader, Box } from '@mui/material';

const ChartCard = ({ title, action, children, height = 300 }) => {
  return (
    <Card sx={{ height: '100%' ,minWidth:'35vw'}}>
      {title && (
        <CardHeader 
          title={title} 
          action={action}
          titleTypographyProps={{ variant: 'h6', fontWeight: 600 }}
        />
      )}
      <CardContent>
        <Box sx={{ height, width: '100%' }}>
          {children}
        </Box>
      </CardContent>
    </Card>
  );
};

export default ChartCard;
