import { types } from "./types";
import axios from "axios";
import queryString from "query-string";


export const fetchReservations = (filters = {}) => ({
    type: types.FETCH_RESERVATIONS,
    payload: axios.get(`${import.meta.env.VITE_API_URL}/api/reservations?${queryString.stringify(filters, {
        arrayFormat: "index"
    })}`)
})

export const fetchReservation = (id) => ({
    type: types.FETCH_RESERVATION,
    payload: axios.get(`${import.meta.env.VITE_API_URL}/api/reservations/${id}`)
})

export const deleteReservation = id => ({
    type: types.DELETE_RESERVATION,
    payload: axios.delete(`${import.meta.env.VITE_API_URL}/api/reservations/${id}`),
    meta: { id }
});

export const createReservation = (data) => ({
    type: types.CREATE_RESERVATION,
    payload: axios.post(`${import.meta.env.VITE_API_URL}/api/reservations`, data),
});

export const createTourReservation = (data) => ({
    type: types.CREATE_TOUR_RESERVATION,
    payload: axios.post(
        `${import.meta.env.VITE_API_URL}/api/reservations/tour`,
        data
    ),
});

export const createTransferReservation = (data) => ({
    type: types.CREATE_TRANSFER_RESERVATION,
    payload: axios.post(
        `${import.meta.env.VITE_API_URL}/api/reservations/transfer`,
        data
    ),
});

export const createExperienceReservation = (data) => ({
    type: types.CREATE_EXPERIENCE_RESERVATION,
    payload: axios.post(
        `${import.meta.env.VITE_API_URL}/api/reservations/experience`,
        data
    ),
});

export const rejectReservation = (id) => ({
    type: types.REJECT_RESERVATION,
    payload: axios.put(
        `${import.meta.env.VITE_API_URL}/api/reservations/${id}/reject`,
    ),
});

export const quoteReservation = (id, data) => ({
    type: types.QUOTE_RESERVATION,
    payload: axios.put(`${import.meta.env.VITE_API_URL}/api/reservations/${id}/quote`, data),
});

export const updateReservation = (id, data) => ({
    type: types.UPDATE_RESERVATION,
    payload: axios.put(`${import.meta.env.VITE_API_URL}/api/reservations/${id}`, data),
});


