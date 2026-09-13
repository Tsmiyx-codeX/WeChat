import { useAuth } from "@clerk/expo";
import axiosInstance from "./axios";

export function useClerkAxios() {
  const { getToken, isLoaded, isSignedIn } = useAuth();

  const request = async (config: any) => {
    if (!isLoaded) {
      throw new Error("Clerk is still loading");
    }

    if (!isSignedIn) {
      throw new Error("User is not signed in");
    }

    // Force a fresh token for API requests.
    const token = await getToken({ skipCache: true });

    if (!token) {
      throw new Error("No Clerk token available");
    }

    console.log("CLERK TOKEN: FRESH TOKEN FOUND");

    return axiosInstance({
      ...config,
      headers: {
        ...(config.headers || {}),
        Authorization: `Bearer ${token}`,
      },
    });
  };

  return {
    get: (url: string, config?: any) =>
      request({
        ...config,
        method: "GET",
        url,
      }),

    post: (url: string, data?: any, config?: any) =>
      request({
        ...config,
        method: "POST",
        url,
        data,
      }),

    put: (url: string, data?: any, config?: any) =>
      request({
        ...config,
        method: "PUT",
        url,
        data,
      }),

    delete: (url: string, config?: any) =>
      request({
        ...config,
        method: "DELETE",
        url,
      }),
  };
}