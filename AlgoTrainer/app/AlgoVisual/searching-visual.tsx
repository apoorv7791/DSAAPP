
// imports 
import React, { useContext, useRef, useState } from 'react';
import { StyleSheet, View, TextInput, Text, Pressable } from 'react-native';
import { ThemeContext } from '@/theme/ThemeContext';

type SearchMode = 'linear' | 'binary' | null;

const SearchingVisual = () => {
    // states 
    const { theme } = useContext(ThemeContext);
    const styles = getStyles(theme);
    const [value, setValue] = useState<string>('');
    const [target, setTarget] = useState<string>('');
    const [isSearching, setIsSearching] = useState<boolean>(false);
    const [array, setArray] = useState<string[]>([]);
    const [message, setMessage] = useState<string>('');
    const [result, setResult] = useState<number | null>(null);
    const [paused, setPaused] = useState<boolean>(false);
    const [searchMode, setSearchMode] = useState<SearchMode>(null);
    const [currentIndex, setCurrentIndex] = useState<number>(-1);
    const [leftIndex, setLeftIndex] = useState<number>(-1);
    const [rightIndex, setRightIndex] = useState<number>(-1);
    const isPaused = useRef(false);
    const isRunning = useRef(false);
    const [reset, setReset] = useState<boolean>(false);
    const delay = (ms: number) =>
        new Promise<void>(resolve => setTimeout(resolve, ms));
    // Pause Functions
    const togglePause = () => {
        setPaused(prev => {
            isPaused.current = !prev;
            return prev;
        })
    }
    const waitIfpaused = async () => {
        while (isPaused.current) {
            await delay(100);
        }
    };
    const resetSearchState = () => {
        setCurrentIndex(-1);
        setLeftIndex(-1);
        setRightIndex(-1);
        setResult(null);
        setMessage('');
        setSearchMode(null);
    };
    // Add Function 
    const AddElement = () => {
        const input = value.trim();
        if (!input) {
            setMessage("Enter an Array element first ")
        }
        const number = Number
    }
    const SortArray = () => {
        const sortedArray = [...array].map(Number).sort((a, b) => a - b);
        setArray(sortedArray.map(String));
    };
    // Linear Search
    const LinearSearch = async (nums: number[], target: number) => {
        setSearchMode('linear');
        setIsSearching(true);
        setMessage('');
        setResult(null);
        for (let i = 0; i < nums.length; i++) {
            await waitIfpaused();
            setCurrentIndex(i);
            await delay(800);

            if (nums[i] === target) {
                setResult(i);
                setMessage(`Element found at index ${i}`);
                setIsSearching(false);
                return i;
            }
        }
        setMessage('Element not found');
        setResult(null);
        setIsSearching(false);
        return -1;
    }
    // Binary Search 
    const BinarySearch = async (nums: number[], target: number) => {
        setSearchMode('binary');
        setIsSearching(true);
        setMessage('');
        setResult(null);
        let left = 0;
        let right = nums.length - 1;
        while (left <= right) {
            let mid = Math.floor((left + right) / 2);
            setCurrentIndex(mid);
            setLeftIndex(left);
            setRightIndex(right);
            if (nums[mid] == target) {
                await waitIfpaused();
                setResult(mid);
                setIsSearching(true);
                setMessage(`Element found at index ${mid}`);
                return mid;
            } else if (nums[mid] > target) {
                right = mid - 1;
            } else {
                left = mid + 1;
            }

        }
        setIsSearching(false);
        setMessage("Element not found: ");
        setResult(null);
        return -1;
    }
    // Rendering
    return (
        <View style={styles.container}>
            <View style={styles.gridContainer}>

                <TextInput
                    style={styles.input}
                    placeholder="Enter Array elements:"
                    placeholderTextColor={theme.textSecondary}
                    keyboardType="numeric"
                    value={value}
                    onChangeText={setValue}
                />

                <TextInput
                    style={styles.inputRow}
                    placeholder="Enter Target Value:"
                    placeholderTextColor={theme.textSecondary}
                    keyboardType="numeric"
                    value={target}
                    onChangeText={setTarget}
                />

                <View style={styles.buttonGrid}>
                    <Pressable style={styles.button} onPress={AddElement}>
                        <Text style={styles.buttonText}>Add Element</Text>
                    </Pressable>
                    <Pressable style={styles.button} onPress={() => LinearSearch(array.map(Number), Number(target))}>
                        {isSearching && searchMode === 'linear' ? (
                            <Text style={styles.buttonText}>Searching...</Text>
                        ) : (
                            <Text style={styles.buttonText}>Linear Search</Text>
                        )}
                    </Pressable>
                    <Pressable style={styles.button} onPress={() => BinarySearch(array.map(Number), Number(target))}>
                        {isSearching && searchMode === 'binary' ? (
                            <Text style={styles.buttonText}>Searching...</Text>
                        ) : (
                            <Text style={styles.buttonText}>Binary Search</Text>
                        )}
                    </Pressable>
                    <Pressable style={styles.button} onPress={() => SortArray()}>
                        <Text style={styles.buttonText}>Sort Array</Text>
                    </Pressable>
                    <View>
                        {message ? (
                            <Text style={{ color: theme.textSecondary, marginTop: 8 }}>
                                {message}
                            </Text>
                        ) : null}
                        {result !== null ? (
                            <Text style={{ color: theme.text }}>

                            </Text>
                        ) : null}
                    </View>
                    <Pressable style={styles.button} onPress={() => togglePause} disabled={!isSearching}>
                        <Text style={styles.buttonText}>
                            {paused ? 'Resume' : 'Pause'}
                        </Text>
                    </Pressable>
                    <Pressable style={styles.button} onPress={resetSearchState} disabled={isSearching}>
                        <Text style={styles.buttonText}>
                            Clear
                        </Text>
                    </Pressable>
                </View>

            </View>
            <View style={styles.arrayContainer}>
                {array.map((item, index) => (
                    <View key={`${item}-${index}`} style={[styles.box, index === currentIndex && styles.activeBox]}>
                        <Text style={styles.boxText}>
                            {item}
                        </Text>
                        <Text style={styles.pointerText}>
                            {
                                index === currentIndex ? "Mid"
                                    : index === leftIndex ? "Left"
                                        : index === rightIndex ? "Right"
                                            : " "
                            }
                        </Text>
                    </View>
                ))}
            </View>
        </View>
    );
}
// Stylesheet Properties 
const getStyles = (theme: any) => {
    return StyleSheet.create({
        container: {
            flex: 1,
            padding: 20,
            justifyContent: 'flex-start',
            alignItems: 'center',
            backgroundColor: theme.background,
        },
        title: {
            fontSize: 26,
            fontWeight: 'bold',
            marginBottom: 8,
            color: theme.text,
        },
        input: {
            width: 180,
            borderWidth: 1,
            borderColor: theme.border,
            backgroundColor: theme.card,
            padding: 10,
            borderRadius: 10,
            color: theme.text,
            alignSelf: 'flex-start',
            marginLeft: -4,
            marginTop: -8,
            marginBottom: 10,
        },
        inputRow: {
            width: 180,
            borderWidth: 1,
            borderColor: theme.border,
            backgroundColor: theme.card,
            padding: 10,
            borderRadius: 10,
            color: theme.text,
            alignSelf: 'flex-start',
            marginBottom: 10,
            marginTop: -4,
        },
        gridContainer: {
            width: '100%',
            alignItems: 'center',
            gap: 10,
        },
        subtitle: {
            fontSize: 16,
            marginBottom: 28,
            color: theme.textSecondary,
        },
        pointerText: {
            fontSize: 10,
            fontWeight: 'bold',
            textAlign: 'center',
            marginTop: 4,
        },
        arrayContainer: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'center',
            marginBottom: 30,
        },
        box: {
            width: 50,
            height: 50,
            borderRadius: 10,
            margin: 6,
            justifyContent: 'center',
            alignItems: 'center',

            backgroundColor: theme.primary,

            elevation: 4,

            shadowColor: '#000',
            shadowOffset: {
                width: 0,
                height: 2,
            },
            shadowOpacity: 0.2,
            shadowRadius: 3,
        },
        activeBox: {
            backgroundColor: theme.textSecondary,
        },
        boxText: {
            color: 'white',
            fontWeight: 'bold',
            fontSize: 15,
        },

        legendContainer: {
            flexDirection: 'row',
            gap: 18,
            marginBottom: 30,
        },

        legendItem: {
            flexDirection: 'row',
            alignItems: 'center',
        },

        legendDot: {
            width: 12,
            height: 12,
            borderRadius: 6,
            marginRight: 6,
        },

        legendText: {
            fontSize: 13,
            fontWeight: '500',
        },

        buttonGrid: {
            width: '100%',
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 10,
        },

        buttonContainer: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'center',
            marginBottom: -80
        },

        button: {
            backgroundColor: theme.primary,
            paddingVertical: 12,
            paddingHorizontal: 18,
            borderRadius: 10,
            margin: 6,
            minWidth: 140,
            alignItems: 'center',
        },

        buttonDisabled: {
            opacity: 0.5,
        },

        buttonText: {
            color: 'white',
            fontWeight: '600',
        },
    });
};

export default SearchingVisual;
