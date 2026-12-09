import { combineReducers } from "redux";
import auth from "./redux-modules/auth";
import application from "./redux-modules/application";
import transfer from "./redux-modules/transfer";
import tour from "./redux-modules/tour";


export const reducer = combineReducers({
    auth,
    application,
    transfer,
    tour,
});
