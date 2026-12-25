import React, { useState, useContext } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    Pressable,
    ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '@/theme/ThemeContext';
import { supabase } from '@/lib/supabase';
import { showToast } from '@/lib/toast';
import { useTranslation } from '@/app/context/LanguageContext';

const Password = () => {
    const { theme } = useContext(ThemeContext);
    const styles = getStyles(theme);
    const { t } = useTranslation();

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleUpdate = async () => {
        if (!newPassword || !confirmPassword) {
            showToast(t('password.fillAll'));
            return;
        }
        if (newPassword.length < 6) {
            showToast(t('password.minChars'));
            return;
        }
        if (newPassword !== confirmPassword) {
            showToast(t('password.mismatch'));
            return;
        }

        try {
            setLoading(true);
            const { error } = await supabase.auth.updateUser({ password: newPassword });

            if (error) {
                showToast(error.message);
            } else {
                showToast(t('password.updated'));
                setNewPassword('');
                setConfirmPassword('');
            }
        } catch (err: any) {
            showToast(err?.message || t('auth.somethingWrong'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.heading}>{t('password.title')}</Text>
            <Text style={styles.subheading}>{t('password.subtitle')}</Text>

            {/* New Password */}
            <Text style={styles.label}>{t('password.newPassword')}</Text>
            <View style={styles.inputWrapper}>
                <TextInput
                    style={styles.input}
                    placeholder={t('password.newPlaceholder')}
                    placeholderTextColor={theme.textTertiary}
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry={!showNew}
                />
                <Pressable onPress={() => setShowNew(!showNew)} style={styles.eyeBtn}>
                    <Ionicons
                        name={showNew ? 'eye-off-outline' : 'eye-outline'}
                        size={20}
                        color={theme.textSecondary}
                    />
                </Pressable>
            </View>

            {/* Confirm Password */}
            <Text style={styles.label}>{t('password.confirmPassword')}</Text>
            <View style={styles.inputWrapper}>
                <TextInput
                    style={styles.input}
                    placeholder={t('password.confirmPlaceholder')}
                    placeholderTextColor={theme.textTertiary}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showConfirm}
                />
                <Pressable onPress={() => setShowConfirm(!showConfirm)} style={styles.eyeBtn}>
                    <Ionicons
                        name={showConfirm ? 'eye-off-outline' : 'eye-outline'}
                        size={20}
                        color={theme.textSecondary}
                    />
                </Pressable>
            </View>

            {/* Strength hint */}
            {newPassword.length > 0 && (
                <Text style={[
                    styles.strengthHint,
                    { color: newPassword.length >= 8 ? theme.success : theme.warning }
                ]}>
                    {newPassword.length >= 8 ? `✓ ${t('password.strengthStrong')}` : `⚠ ${t('password.strengthWeak')}`}
                </Text>
            )}

            <Pressable
                style={[styles.saveBtn, loading && { opacity: 0.6 }]}
                onPress={handleUpdate}
                disabled={loading}
            >
                <Text style={styles.saveBtnText}>
                    {loading ? t('password.updating') : t('password.updateBtn')}
                </Text>
            </Pressable>
        </ScrollView>
    );
};

const getStyles = (theme: any) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.bg,
        },
        content: {
            padding: 20,
            paddingBottom: 40,
        },
        heading: {
            fontSize: 24,
            fontWeight: '700',
            color: theme.text,
            marginBottom: 8,
        },
        subheading: {
            fontSize: 15,
            color: theme.textSecondary,
            marginBottom: 28,
            lineHeight: 22,
        },
        label: {
            fontSize: 14,
            fontWeight: '600',
            color: theme.text,
            marginBottom: 8,
        },
        inputWrapper: {
            flexDirection: 'row',
            alignItems: 'center',
            borderWidth: 1.5,
            borderColor: theme.border,
            borderRadius: 12,
            backgroundColor: theme.bgCard,
            marginBottom: 20,
            paddingRight: 12,
        },
        input: {
            flex: 1,
            padding: 14,
            fontSize: 15,
            color: theme.text,
        },
        eyeBtn: {
            padding: 4,
        },
        strengthHint: {
            fontSize: 13,
            marginBottom: 20,
            marginTop: -10,
        },
        saveBtn: {
            backgroundColor: theme.primary,
            paddingVertical: 14,
            borderRadius: 12,
            alignItems: 'center',
            marginTop: 8,
        },
        saveBtnText: {
            color: theme.textInverse,
            fontSize: 16,
            fontWeight: '700',
        },
    });

export default Password;
