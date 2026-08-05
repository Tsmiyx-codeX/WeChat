import axios from "axios";

export const axiosInstance = axios.create({
  baseURL: import.meta.env.MODE === "development" ? "http://localhost:3000/api" : "/api", //If development mode, use localhost, otherwise use the production API endpoint
  withCredentials: true,//When we sned api request to the backend, we want to include the cookies in the request so that the backend can identify the user and send back the response accordingly
});