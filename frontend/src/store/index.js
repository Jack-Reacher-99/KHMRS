import { configureStore } from '@reduxjs/toolkit';
import reservationReducer from './slices/reservationSlice';
import roomReducer from './slices/roomSlice';
import propertyReducer from './slices/propertySlice';
import paymentReducer from './slices/paymentSlice';
import customerReducer from './slices/customerSlice';
import travelCompanyReducer from './slices/travelCompanySlice';
import notificationReducer from './slices/notificationSlice';

export const store = configureStore({
  reducer: {
    reservations: reservationReducer,
    rooms: roomReducer,
    properties: propertyReducer,
    payments: paymentReducer,
    customers: customerReducer,
    travelCompanies: travelCompanyReducer,
    notifications: notificationReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: ['your/action/type'],
        // Ignore these field paths in all actions
        ignoredActionPaths: ['meta.arg', 'payload.timestamp'],
        // Ignore these paths in the state
        ignoredPaths: ['items.dates'],
      },
    }),
});

export default store;
