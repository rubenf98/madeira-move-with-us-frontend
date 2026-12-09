import { types } from "./types";
import axios from "axios";
import queryString from "query-string";


export const fetchTours = (filters = {}) => ({
    type: types.FETCH_TOURS,
    payload: axios.get(`${import.meta.env.VITE_API_URL}/api/tours?${queryString.stringify(filters, {
        arrayFormat: "index"
    })}`)
})

export const fetchTour = (id) => ({
    type: types.FETCH_TOUR,
    payload: axios.get(`${import.meta.env.VITE_API_URL}/api/tours/${id}`)
})

export const deleteTour = id => ({
    type: types.DELETE_TOUR,
    payload: axios.delete(`${import.meta.env.VITE_API_URL}/api/tours/${id}`),
    meta: { id }
});

export const createTour = (data) => ({
    type: types.CREATE_TOUR,
    payload: axios.post(`${import.meta.env.VITE_API_URL}/api/tours`, data),
});

export const updateSelfTour = (id) => ({
    type: types.UPDATE_SELF_TOUR,
    payload: axios.post(`${import.meta.env.VITE_API_URL}/api/update-calendar/${id}`),
});

export const updateTour = (id, data) => ({
    type: types.UPDATE_TOUR,
    payload: axios.put(`${import.meta.env.VITE_API_URL}/api/tours/${id}`, data),
});


