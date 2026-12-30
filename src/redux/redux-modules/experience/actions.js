import { types } from "./types";
import axios from "axios";
import queryString from "query-string";


export const fetchExperiences = (filters = {}) => ({
    type: types.FETCH_EXPERIENCES,
    payload: axios.get(`${import.meta.env.VITE_API_URL}/api/experiences?${queryString.stringify(filters, {
        arrayFormat: "index"
    })}`)
})

export const fetchExperience = (id) => ({
    type: types.FETCH_EXPERIENCE,
    payload: axios.get(`${import.meta.env.VITE_API_URL}/api/experiences/${id}`)
})

export const deleteExperience = id => ({
    type: types.DELETE_EXPERIENCE,
    payload: axios.delete(`${import.meta.env.VITE_API_URL}/api/experiences/${id}`),
    meta: { id }
});

export const createExperience = (data) => ({
    type: types.CREATE_EXPERIENCE,
    payload: axios.post(`${import.meta.env.VITE_API_URL}/api/experiences`, data),
});

export const updateSelfExperience = (id) => ({
    type: types.UPDATE_SELF_EXPERIENCE,
    payload: axios.post(`${import.meta.env.VITE_API_URL}/api/update-calendar/${id}`),
});

export const updateExperience = (id, data) => ({
    type: types.UPDATE_EXPERIENCE,
    payload: axios.put(`${import.meta.env.VITE_API_URL}/api/experiences/${id}`, data),
});


