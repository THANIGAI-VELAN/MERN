import { createContext, useEffect } from "react";
import { useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";

export const AppContext = createContext();
export const AppContextProvider = (props) => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const [isLoggedIn, setisLoggedIn] = useState(false);
    const [userData, setuserData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    
    const getUserData = async () => {
        try {
            console.log('Fetching user data...');
            const { data } = await axios.get(backendUrl + '/api/user/data', { withCredentials: true });
            console.log('User data response:', data);
            if (data.success && data.userData.name) {
                console.log('Setting user data:', data.userData.name);
                setuserData(data.userData);
                setisLoggedIn(true);
                return data;
            } else {
                console.log('No user data or unsuccessful response');
                setuserData(null);
                setisLoggedIn(false);
                if (data.message) toast.error(data.message);
            }
        } catch (err) {
            console.error("Error fetching user data:", err);
            setuserData(null);
            setisLoggedIn(false);
            if (err.response?.status !== 401) {
                toast.error("Error fetching user data");
            }
        } finally {
            setIsLoading(false);
        }
    }

    const getAuthState = async () => {
        try {
            console.log('Checking auth state...');
            const { data } = await axios.post(backendUrl + '/api/auth/is-auth', {}, { withCredentials: true });
            console.log('Auth state response:', data);
            if (data.success && data.isLoggedIn) {
                setisLoggedIn(true);
                await getUserData();
            } else {
                setisLoggedIn(false);
                setuserData(null);
            }
        } catch (error) {
            console.error("Auth state error:", error);
            setisLoggedIn(false);
            setuserData(null);
            if (error.response?.status !== 401) {
                toast.error("Error checking authentication state");
            }
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        getAuthState();
    }, [])

    // Add another useEffect to fetch user data when isLoggedIn changes
    useEffect(() => {
        if (isLoggedIn) {
            getUserData();
        }
    }, [isLoggedIn]);
    
    
    const value = {
        backendUrl,
        isLoggedIn,
        setisLoggedIn,
        userData,
        setuserData,
        getUserData,
        getAuthState
    }
    return (
        <AppContext.Provider value={value}>{props.children}</AppContext.Provider>
    )
}