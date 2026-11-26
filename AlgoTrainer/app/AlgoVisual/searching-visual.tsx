import React, { useContext, useEffect, useRef, useState } from 'react';
import {
    Animated,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { ThemeContext } from '@/theme/ThemeContext';

type SearchMode = 'linear' | 'binary' | null;

const SearchingVisual = () => {
    const { theme } = useContext(ThemeContext);
    const styles = getStyles(theme);

    const [value, setValue] = useState('');
    const [target, setTarget] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [array, setArray] = useState<string[]>([]);
    const [message, setMessage] = useState('');
    const [result, setResult] = useState<number | null>(null);
    const [paused, setPaused] = useState(false);
    const [searchMode, setSearchMode] = useState<SearchMode>(null);
    const [currentIndex, setCurrentIndex] = useState(-1);
    const [leftIndex, setLeftIndex] = useState(-1);
    const [rightIndex, setRightIndex] = useState(-1);

    const isPaused = useRef(false);
    const isRunning = useRef(false);
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const delay = (ms: number) =>
        new Promise<void>((resolve) => setTimeout(resolve, ms));

    useEffect(() => {
        if (currentIndex === -1) {
            scaleAnim.setValue(1);
            return;
        }

        scaleAnim.setValue(0.85);
        Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
            speed: 18,
            bounciness: 8,
        }).start();
    }, [currentIndex, scaleAnim]);

    const waitIfPaused = async () => {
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

    const addElement = () => {
        const input = value.trim();

        if (!input) {
            setMessage('Enter an array element first.');
            return;
        }

        const number = Number(input);
        if (!Number.isFinite(number)) {
            setMessage('Please enter a valid number.');
            return;
        }

        if (isSearching) return;

        setArray((prev) => [...prev, String(number)]);
        setValue('');
        resetSearchState();
        setMessage('');
    };

    const clearAll = () => {
        if (isSearching) return;

        setArray([]);
        setValue('');
        setTarget('');
        isPaused.current = false;
        isRunning.current = false;
        setPaused(false);
        setIsSearching(false);
        resetSearchState();
        setMessage('');
        scaleAnim.setValue(1);
    };

    const sortArray = () => {
        if (isSearching) return;

        const sortedArray = [...array]
            .map(Number)
            .sort((a, b) => a - b);

        setArray(sortedArray.map(String));
        resetSearchState();
        setMessage('Array sorted in ascending order.');
    };

    const validateSearch = (): number | null => {
        if (array.length === 0) {
            setMessage('Add at least one array element first.');
            return null;
        }

        if (!target.trim()) {
            setMessage('Enter a target value first.');
            return null;
        }

        const targetNumber = Number(target.trim());
        if (!Number.isFinite(targetNumber)) {
            setMessage('Please enter a valid target number.');
            return null;
        }

        return targetNumber;
    };

    const linearSearch = async (nums: number[], targetNumber: number) => {
        if (isRunning.current) return;

        isRunning.current = true;
        isPaused.current = false;
        setPaused(false);
        setSearchMode('linear');
        setIsSearching(true);
        setMessage('Starting linear search...');
        setResult(null);
        setCurrentIndex(-1);
        setLeftIndex(-1);
        setRightIndex(-1);

        for (let i = 0; i < nums.length; i++) {
            await waitIfPaused();
            setCurrentIndex(i);
            setMessage(`Checking index ${i}: is ${nums[i]} equal to ${targetNumber}?`);
            await delay(800);

            if (nums[i] === targetNumber) {
                setResult(i);
                setMessage(`Element found at index ${i}.`);
                isRunning.current = false;
                setIsSearching(false);
                return i;
            }
        }

        setMessage('Element not found in the array.');
        setResult(null);
        isRunning.current = false;
        setIsSearching(false);
        return -1;
    };

    const binarySearch = async (nums: number[], targetNumber: number) => {
        if (isRunning.current) return;

        if (nums.some((number, index) => index > 0 && nums[index - 1] > number)) {
            setMessage('Sort the array before running Binary Search.');
            return;
        }

        isRunning.current = true;
        isPaused.current = false;
        setPaused(false);
        setSearchMode('binary');
        setIsSearching(true);
        setMessage('Starting binary search...');
        setResult(null);

        let left = 0;
        let right = nums.length - 1;

        while (left <= right) {
            await waitIfPaused();

            const mid = Math.floor((left + right) / 2);
            setCurrentIndex(mid);
            setLeftIndex(left);
            setRightIndex(right);
            setMessage(`Checking middle index ${mid}: ${nums[mid]} compared with ${targetNumber}.`);
            await delay(800);

            if (nums[mid] === targetNumber) {
                setResult(mid);
                setMessage(`Element found at index ${mid}.`);
                isRunning.current = false;
                setIsSearching(false);
                return mid;
            }

            if (nums[mid] > targetNumber) {
                setMessage(`${nums[mid]} is greater than ${targetNumber}. Search the left half.`);
                right = mid - 1;
            } else {
                setMessage(`${nums[mid]} is less than ${targetNumber}. Search the right half.`);
                left = mid + 1;
            }
        }

        setMessage('Element not found in the array.');
        setResult(null);
        isRunning.current = false;
        setIsSearching(false);
        return -1;
    };

    const startLinearSearch = () => {
        const targetNumber = validateSearch();
        if (targetNumber === null) return;
        void linearSearch(array.map(Number), targetNumber);
    };

    const startBinarySearch = () => {
        const targetNumber = validateSearch();
        if (targetNumber === null) return;
        void binarySearch(array.map(Number), targetNumber);
    };

    const togglePause = () => {
        setPaused((prev) => {
            const next = !prev;
            isPaused.current = next;
            return next;
        });
    };

    return (
        <View style={styles.container}>
            <View style={styles.gridContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="Enter array element"
                    placeholderTextColor={theme.textSecondary}
                    keyboardType="numeric"
                    value={value}
                    onChangeText={setValue}
                    editable={!isSearching}
                />

                <TextInput
                    style={styles.inputRow}
                    placeholder="Enter target value"
                    placeholderTextColor={theme.textSecondary}
                    keyboardType="numeric"
                    value={target}
                    onChangeText={setTarget}
                    editable={!isSearching}
                />

                <View style={styles.buttonGrid}>
                    <Pressable
                        style={[styles.button, isSearching && styles.buttonDisabled]}
                        onPress={addElement}
                        disabled={isSearching}
                    >
                        <Text style={styles.buttonText}>Add Element</Text>
                    </Pressable>

                    <Pressable
                        style={[styles.button, isSearching && styles.buttonDisabled]}
                        onPress={startLinearSearch}
                        disabled={isSearching}
                    >
                        <Text style={styles.buttonText}>Linear Search</Text>
                    </Pressable>

                    <Pressable
                        style={[styles.button, isSearching && styles.buttonDisabled]}
                        onPress={startBinarySearch}
                        disabled={isSearching}
                    >
                        <Text style={styles.buttonText}>Binary Search</Text>
                    </Pressable>

                    <Pressable
                        style={[styles.button, isSearching && styles.buttonDisabled]}
                        onPress={sortArray}
                        disabled={isSearching || array.length === 0}
                    >
                        <Text style={styles.buttonText}>Sort Array</Text>
                    </Pressable>

                    <Pressable
                        style={[styles.button, (!isSearching || paused) && styles.buttonDisabled]}
                        onPress={togglePause}
                        disabled={!isSearching}
                    >
                        <Text style={styles.buttonText}>
                            {paused ? 'Resume' : 'Pause'}
                        </Text>
                    </Pressable>

                    <Pressable
                        style={[styles.button, isSearching && styles.buttonDisabled]}
                        onPress={clearAll}
                        disabled={isSearching}
                    >
                        <Text style={styles.buttonText}>Clear All</Text>
                    </Pressable>
                </View>

                {!!message && (
                    <Text style={styles.message}>{message}</Text>
                )}

                {result !== null && (
                    <Text style={styles.result}>
                        Found at index {result}
                    </Text>
                )}
            </View>

            <View style={styles.arrayContainer}>
                {array.map((item, index) => (
                    <Animated.View
                        key={`${item}-${index}`}
                        style={[
                            styles.box,
                            index === currentIndex && styles.activeBox,
                            {
                                transform: [
                                    {
                                        scale: index === currentIndex ? scaleAnim : 1,
                                    },
                                ],
                            },
                        ]}
                    >
                        <Text style={styles.boxText}>{item}</Text>
                        <Text style={styles.pointerText}>
                            {index === currentIndex
                                ? searchMode === 'binary' ? 'Mid' : 'Current'
                                : index === leftIndex
                                    ? 'Left'
                                    : index === rightIndex
                                        ? 'Right'
                                        : ` ${index} `}
                        </Text>
                    </Animated.View>
                ))}
            </View>
        </View>
    );
};

const getStyles = (theme: any) =>
    StyleSheet.create({
        container: {
            flex: 1,
            padding: 20,
            justifyContent: 'flex-start',
            alignItems: 'center',
            backgroundColor: theme.background,
        },
        input: {
            width: '100%',
            borderWidth: 1,
            borderColor: theme.border,
            backgroundColor: theme.card,
            padding: 10,
            borderRadius: 10,
            color: theme.text,
            marginBottom: 10,
        },
        inputRow: {
            width: '100%',
            borderWidth: 1,
            borderColor: theme.border,
            backgroundColor: theme.card,
            padding: 10,
            borderRadius: 10,
            color: theme.text,
            marginBottom: 10,
        },
        gridContainer: {
            width: '100%',
            alignItems: 'center',
            gap: 10,
        },
        buttonGrid: {
            width: '100%',
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 10,
        },
        arrayContainer: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'center',
            marginTop: 24,
            marginBottom: 30,
        },
        box: {
            width: 58,
            minHeight: 64,
            borderRadius: 10,
            margin: 6,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: theme.primary,
            elevation: 4,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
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
        pointerText: {
            color: 'white',
            fontSize: 9,
            fontWeight: 'bold',
            textAlign: 'center',
            marginTop: 4,
        },
        message: {
            color: theme.textSecondary,
            marginTop: 8,
            textAlign: 'center',
        },
        result: {
            color: theme.text,
            fontWeight: 'bold',
            marginTop: 6,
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

export default SearchingVisual;
