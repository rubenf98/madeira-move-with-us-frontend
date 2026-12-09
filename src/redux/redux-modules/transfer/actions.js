import { types } from "./types";
import axios from "axios";
import queryString from "query-string";


export const fetchTransfers = (filters = {}) => ({
    type: types.FETCH_TRANSFERS,
    payload: axios.get(`${import.meta.env.VITE_API_URL}/api/transfers?${queryString.stringify(filters, {
        arrayFormat: "index"
    })}`)
})

export const fetchTransfer = (id) => ({
    type: types.FETCH_TRANSFER,
    payload: axios.get(`${import.meta.env.VITE_API_URL}/api/transfers/${id}`)
})

export const deleteTransfer = id => ({
    type: types.DELETE_TRANSFER,
    payload: axios.delete(`${import.meta.env.VITE_API_URL}/api/transfers/${id}`),
    meta: { id }
});

export const createTransfer = (data) => ({
    type: types.CREATE_TRANSFER,
    payload: axios.post(`${import.meta.env.VITE_API_URL}/api/transfers`, data),
});

export const updateSelfTransfer = (id) => ({
    type: types.UPDATE_SELF_TRANSFER,
    payload: axios.post(`${import.meta.env.VITE_API_URL}/api/update-calendar/${id}`),
});

export const updateTransfer = (id, data) => ({
    type: types.UPDATE_TRANSFER,
    payload: axios.put(`${import.meta.env.VITE_API_URL}/api/transfers/${id}`, data),
});


