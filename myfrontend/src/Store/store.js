import { configureStore } from '@reduxjs/toolkit';
import { doctorApi } from '../Services/apiSlice';

export const store = configureStore({
  reducer: {
    [doctorApi.reducerPath]: doctorApi.reducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(doctorApi.middleware)
});
