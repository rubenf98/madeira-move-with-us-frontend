import { types } from "./types";

export const initialState = {
    data: [],
    meta: {},
    links: {},
    loading: false,
    current: {},
};

export default (state = initialState, action = {}) => {
    switch (action.type) {

        // Pending
        case `${types.DELETE_RESERVATION}_PENDING`:
        case `${types.CREATE_TRANSFER_RESERVATION}_PENDING`:
        case `${types.CREATE_TOUR_RESERVATION}_PENDING`:
        case `${types.CREATE_EXPERIENCE_RESERVATION}_PENDING`:
        case `${types.UPDATE_RESERVATION}_PENDING`:
        case `${types.QUOTE_RESERVATION}_PENDING`:
        case `${types.REJECT_RESERVATION}_PENDING`:
        case `${types.FETCH_RESERVATIONS}_PENDING`:
        case `${types.FETCH_RESERVATION}_PENDING`:
            return {
                ...state,
                loading: true,
            };

        // Rejected
        case `${types.QUOTE_RESERVATION}_REJECTED`:
        case `${types.REJECT_RESERVATION}_REJECTED`:
        case `${types.UPDATE_RESERVATION}_REJECTED`:
        case `${types.DELETE_RESERVATION}_REJECTED`:
        case `${types.CREATE_TRANSFER_RESERVATION}_REJECTED`:
        case `${types.CREATE_TOUR_RESERVATION}_REJECTED`:
        case `${types.CREATE_EXPERIENCE_RESERVATION}_REJECTED`:
            return {
                ...state,
                loading: false,
            };

        // Created
        case `${types.CREATE_TRANSFER_RESERVATION}_FULFILLED`:
        case `${types.CREATE_TOUR_RESERVATION}_FULFILLED`:
        case `${types.CREATE_EXPERIENCE_RESERVATION}_FULFILLED`:
            return {
                ...state,
                loading: false,
                data: [action.payload.data.data, ...state.data],
            };

        // Deleted
        case `${types.DELETE_RESERVATION}_FULFILLED`:
            return {
                ...state,
                loading: false,
                data: state.data.filter(
                    record => record.id !== action.meta.id
                ),
            };

        // Updated
        case `${types.UPDATE_RESERVATION}_FULFILLED`:
        case `${types.QUOTE_RESERVATION}_FULFILLED`:
        case `${types.REJECT_RESERVATION}_FULFILLED`:
            return {
                ...state,
                loading: false,
                data: state.data.map(record =>
                    record.id === action.payload.data.data.id
                        ? action.payload.data.data
                        : record
                ),
            };

        // Fetch one rejected
        case `${types.FETCH_RESERVATION}_REJECTED`:
            return {
                ...state,
                loading: false,
                current: {},
            };

        // Fetch all rejected
        case `${types.FETCH_RESERVATIONS}_REJECTED`:
            return {
                ...state,
                loading: false,
                data: [],
            };

        // Fetch one fulfilled
        case `${types.FETCH_RESERVATION}_FULFILLED`:
            return {
                ...state,
                loading: false,
                current: action.payload.data.data,
            };

        // Fetch all fulfilled
        case `${types.FETCH_RESERVATIONS}_FULFILLED`:
            return {
                ...state,
                loading: false,
                data: action.payload.data.data,
                meta: action.payload.data.meta,
                links: action.payload.data.links,
            };

        default:
            return state;
    }
};
