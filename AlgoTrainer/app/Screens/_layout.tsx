import React from 'react';
import { Stack, Redirect, usePathname } from 'expo-router';
import { useAuth } from '@/auth/AuthContext';

/** Screens reachable without an account. */
const PUBLIC_PATHS = ['/Screens/ForgotPassword', '/Screens/Language'];

const ScreensLayout = () => {
    const { isLoggedIn, initialized } = useAuth();
    const pathname = usePathname();

    const isPublic = PUBLIC_PATHS.some(
        (p) => pathname === p || pathname.startsWith(`${p}/`),
    );

    if (initialized && !isLoggedIn && !isPublic) {
        return <Redirect href="/Registration/Login" />;
    }

    return (
        <Stack>
            <Stack.Screen name="Email" options={{ title: "Email" }} />
            <Stack.Screen name="Password" options={{ title: "Password" }} />
            <Stack.Screen name="Language" options={{ title: "Language" }} />
            <Stack.Screen name="Profile" options={{ title: "Profile" }} />
            <Stack.Screen name="ForgotPassword" options={{ title: "Forgot-Password" }} />
        </Stack>
    );
}

export default ScreensLayout;
