import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const apiBaseUrl = import.meta.env.VITE_API_BASE || '/api';

export const doctorApi = createApi({
  reducerPath: 'doctorApi',
  baseQuery: fetchBaseQuery({ baseUrl: apiBaseUrl }),
  tagTypes: ['Doctor', 'Date', 'Slot'],

  endpoints: (builder) => ({

    getUniqueDoctorIds: builder.query({

      query: () => '/doctors/unique',
      transformResponse: (response) => {
        if (response.status === false) {
          throw new Error(response.message);
        }
        return response.data?.doctorIds || response.doctorIds || [];
      },
      providesTags: ['Doctor']
    }),

    getDoctorDates: builder.query({
      query: (doctorId) => `/doctors/${doctorId}/dates`,
      transformResponse: (response) => {
        if (response.status === false) {
          throw new Error(response.message);
        }
        return response.data?.dates || response.dates || [];
      },
      providesTags: (result, error, doctorId) => [{ type: 'Date', id: doctorId }]
    }),
    
    getDoctorSlots: builder.query({
      query: ({ doctorId, date }) => {
        let url = `/doctors/${doctorId}/slots`;
        if (date) {
          url += `?date=${encodeURIComponent(date)}`;
        }
        return url;
      },
      transformResponse: (response) => {
        if (response.status === false) {
          throw new Error(response.message);
        }
        return response.data?.slots || response.slots || [];
      },
      providesTags: (result, error, { doctorId, date }) => [
        { type: 'Slot', id: `${doctorId}-${date || 'all'}` }
      ]
    }),
    
    createDoctorAvailability: builder.mutation({
      query: (body) => ({
        url: '/doctors/availability',
        method: 'POST',
        body
      }),
      transformResponse: (response) => {
        if (response.status === false) {
          throw new Error(response.message);
        }
        return response;
      },
      invalidatesTags: ['Doctor', 'Date', 'Slot']
    }),

    bookAppointment: builder.mutation({
      query: (body) => ({
        url: '/appointments/book',
        method: 'POST',
        body
      }),
      transformResponse: (response) => {
        if (response.status === false) {
          throw new Error(response.message);
        }
        return response;
      },
      invalidatesTags: ['Slot']
    })
    
  })
});

export const {
  useGetUniqueDoctorIdsQuery,
  useGetDoctorDatesQuery,
  useGetDoctorSlotsQuery,
  useCreateDoctorAvailabilityMutation,
  useBookAppointmentMutation
} = doctorApi;
