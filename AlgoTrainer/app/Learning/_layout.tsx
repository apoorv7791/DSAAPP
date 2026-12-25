import React from 'react';
import { Stack, Redirect } from 'expo-router';
import { useAuth } from '@/auth/AuthContext';

const LearnLayout = () => {
    const { isLoggedIn, initialized } = useAuth();

    if (initialized && !isLoggedIn) {
        return <Redirect href="/Registration/Login" />;
    }

    return (
        <Stack>
            <Stack.Screen name='difficulty' options={{ title: "Difficulty Level" }} />
            <Stack.Screen name='dailygoal' options={{ title: "Daily Goal" }} />
            <Stack.Screen name='progress' options={{ title: "Progress Tracking" }} />
        </Stack>
    );
}

export default LearnLayout;
