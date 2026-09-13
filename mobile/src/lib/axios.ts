import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "http://10.225.205.29:3000/api",
});

export default axiosInstance;