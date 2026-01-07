import axios from "axios";

export const authorizationHeaders = () => {
    const adminToken = localStorage.getItem("admin-G9-token");
    const subAdminToken = localStorage.getItem("Subadmin-G9-token");

    // Priority: admin → subadmin
    const token = adminToken || subAdminToken;

    return {
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
    };
};


export const authorizationHeadersImage = () => {
    const adminToken = localStorage.getItem("admin-G9-token");
    const subAdminToken = localStorage.getItem("Subadmin-G9-token");

    // Priority: admin → subadmin
    const token = adminToken || subAdminToken;


    return {
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
        }
    }
}

export const Axios = axios.create({
    baseURL: import.meta.env.VITE_APP_ADMIN_API,
})