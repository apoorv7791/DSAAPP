
import React, { useEffect, useRef } from 'react';
import {
    StyleSheet,
    View,
    TextInput,
    Text,
    Pressable,
    Animated,
    LayoutAnimation,
    Platform,
    UIManager,
} from 'react-native';

import { ThemeContext } from '@/theme/ThemeContext';

type Algorithm = 'bubble' | 'selection' | 'insertion';

type ArrayItem = {
    id: number;
    value: number;
};

const STEP_DELAY = 350;

const wait = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, ms));

// Enable layout animations on Android
if (
    Platform.OS === 'android' &&
    UIManager.setLayoutAnimationEnabledExperimental
) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const SortingVisual = () => {
    const { theme } = React.useContext(ThemeContext);
    const styles = getStyles(theme);

    // State
    const [array, setArray] = React.useState<ArrayItem[]>([]);
    const [input, setInput] = React.useState('');
    const [sorting, setSorting] = React.useState(false);
    const [isPaused, setIsPaused] = React.useState(false);

    const [comparing, setComparing] = React.useState<number[]>([]);
    const [swapping, setSwapping] = React.useState<number[]>([]);
    const [sorted, setSorted] = React.useState<number[]>([]);

    const [algorithm, setAlgorithm] =
        React.useState<Algorithm>('bubble');

    // Refs
    const sortingRef = useRef(false);
    const isPausedRef = useRef(false);
    const nextIdRef = useRef(0);

    const scaleAnim = useRef(new Animated.Value(1)).current;

    // Animate active boxes
    useEffect(() => {
        scaleAnim.setValue(1);

        Animated.spring(scaleAnim, {
            toValue: comparing.length || swapping.length ? 1.07 : 1,
            useNativeDriver: true,
            speed: 16,
            bounciness: 5,
        }).start();
    }, [comparing, swapping, scaleAnim]);

    // Smoothly animate array layout changes
    const animateArrayUpdate = () => {
        LayoutAnimation.configureNext(
            LayoutAnimation.Presets.easeInEaseOut
        );
    };

    // Pause support
    const waitIfPaused = async () => {
        while (isPausedRef.current) {
            await wait(100);
        }
    };

    const nextStep = async () => {
        await waitIfPaused();
        await wait(STEP_DELAY);
        await waitIfPaused();
    };

    // Shared helpers
    const resetHighlights = () => {
        setComparing([]);
        setSwapping([]);
        setSorted([]);
    };

    const addElement = () => {
        if (sortingRef.current) return;

        const num = Number(input);

        if (input.trim() === '' || !Number.isFinite(num)) {
            return;
        }

        setArray((prev) => [
            ...prev,
            {
                id: nextIdRef.current++,
                value: num,
            },
        ]);

        setInput('');
        resetHighlights();
    };

    const clearArray = () => {
        if (sortingRef.current) return;

        setArray([]);
        setInput('');
        resetHighlights();
    };

    const randomizeArray = () => {
        if (sortingRef.current) return;

        const size = Math.floor(Math.random() * 6) + 4;

        const randomArray: ArrayItem[] = Array.from(
            { length: size },
            () => ({
                id: nextIdRef.current++,
                value: Math.floor(Math.random() * 90) + 10,
            })
        );

        setArray(randomArray);
        resetHighlights();
    };

    // Bubble Sort
    const bubbleSort = async (arr: ArrayItem[]) => {
        const a = [...arr];
        const done = new Set<number>();

        for (let i = 0; i < a.length - 1; i++) {
            let swapped = false;

            for (let j = 0; j < a.length - 1 - i; j++) {
                setComparing([j, j + 1]);
                await nextStep();

                if (a[j].value > a[j + 1].value) {
                    setSwapping([j, j + 1]);

                    [a[j], a[j + 1]] = [a[j + 1], a[j]];

                    animateArrayUpdate();
                    setArray([...a]);

                    swapped = true;
                    await nextStep();
                }

                setSwapping([]);
            }

            done.add(a.length - 1 - i);
            setSorted([...done]);
            setComparing([]);

            if (!swapped) break;
        }

        return a;
    };

    // Selection Sort
    const selectionSort = async (arr: ArrayItem[]) => {
        const a = [...arr];
        const done = new Set<number>();

        for (let i = 0; i < a.length - 1; i++) {
            let minIndex = i;

            for (let j = i + 1; j < a.length; j++) {
                setComparing([minIndex, j]);
                await nextStep();

                if (a[j].value < a[minIndex].value) {
                    minIndex = j;
                }
            }

            if (minIndex !== i) {
                setSwapping([i, minIndex]);

                [a[i], a[minIndex]] = [a[minIndex], a[i]];

                animateArrayUpdate();
                setArray([...a]);

                await nextStep();
                setSwapping([]);
            }

            done.add(i);
            setSorted([...done]);
            setComparing([]);
        }

        return a;
    };

    // Insertion Sort
    const insertionSort = async (arr: ArrayItem[]) => {
        const a = [...arr];

        for (let i = 1; i < a.length; i++) {
            let j = i;

            while (
                j > 0 &&
                a[j - 1].value > a[j].value
            ) {
                setComparing([j - 1, j]);
                await nextStep();

                setSwapping([j - 1, j]);

                [a[j - 1], a[j]] = [a[j], a[j - 1]];

                animateArrayUpdate();
                setArray([...a]);

                await nextStep();

                setSwapping([]);
                j--;
            }

            setSorted(
                Array.from({ length: i + 1 }, (_, index) => index)
            );

            setComparing([]);
        }

        return a;
    };

    // Merge Sort
    const mergeSort = async (arr: ArrayItem[]) => {
        const a = [...arr];

        const merge = async (
            left: number,
            mid: number,
            right: number
        ): Promise<ArrayItem[]> => {
            const temp = a.slice(left, right + 1);
            let i = 0;
            let j = mid - left + 1;
            let k = left;

            const leftSize = mid - left + 1;
            const rightSize = right - mid;

            while (i < leftSize && j < leftSize + rightSize) {
                setComparing([left + i, left + (j - (mid - left + 1))]);
                await nextStep();

                if (temp[j].value < temp[i].value) {
                    a[k] = temp[j];
                    j++;
                } else {
                    a[k] = temp[i];
                    i++;
                }

                animateArrayUpdate();
                setArray([...a]);
                await nextStep();
                k++;
            }

            while (i < leftSize) {
                a[k] = temp[i];
                i++;
                k++;
            }

            while (j < leftSize + rightSize) {
                a[k] = temp[j];
                j++;
                k++;
            }

            return a;
        };

        const sort = async (
            left: number,
            right: number
        ): Promise<void> => {
            if (left >= right) return;

            const mid = Math.floor((left + right) / 2);

            await sort(left, mid);
            await sort(mid + 1, right);

            await merge(left, mid, right);
        };

        await sort(0, a.length - 1);

        return a;
    };

    // Quick Sort
    const quickSort = async (arr: ArrayItem[]) => {
        const a = [...arr];

        const partition = async (
            low: number,
            high: number
        ): Promise<number> => {
            const pivot = a[high].value;
            let i = low - 1;

            setComparing([high]);
            await nextStep();

            for (let j = low; j < high; j++) {
                setComparing([j, high]);
                await nextStep();

                if (a[j].value < pivot) {
                    i++;

                    if (i !== j) {
                        setSwapping([i, j]);

                        [a[i], a[j]] = [a[j], a[i]];

                        animateArrayUpdate();
                        setArray([...a]);

                        await nextStep();
                        setSwapping([]);
                    }
                }
            }

            if (i + 1 !== high) {
                setSwapping([i + 1, high]);

                [a[i + 1], a[high]] = [a[high], a[i + 1]];

                animateArrayUpdate();
                setArray([...a]);

                await nextStep();
                setSwapping([]);
            }

            return i + 1;
        };

        const sort = async (
            low: number,
            high: number
        ): Promise<void> => {
            if (low >= high) return;

            const pivotIndex = await partition(low, high);

            await sort(low, pivotIndex - 1);
            await sort(pivotIndex + 1, high);
        };

        await sort(0, a.length - 1);

        return a;
    };

    // Heap Sort
    const heapSort = async (arr: ArrayItem[]) => {
        const a = [...arr];
        const n = a.length;

        const heapify = async (size: number, root: number) => {
            let largest = root;
            const left = 2 * root + 1;
            const right = 2 * root + 2;

            setComparing([largest, left]);
            await nextStep();

            if (
                left < size &&
                a[left].value > a[largest].value
            ) {
                largest = left;
            }

            setComparing([largest, right]);
            await nextStep();

            if (
                right < size &&
                a[right].value > a[largest].value
            ) {
                largest = right;
            }

            if (largest !== root) {
                setSwapping([root, largest]);

                [a[root], a[largest]] = [a[largest], a[root]];

                animateArrayUpdate();
                setArray([...a]);

                await nextStep();
                setSwapping([]);

                await heapify(size, largest);
            }
        };

        for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
            await heapify(n, i);
        }

        for (let i = n - 1; i > 0; i--) {
            setSwapping([0, i]);

            [a[0], a[i]] = [a[i], a[0]];

            animateArrayUpdate();
            setArray([...a]);

            await nextStep();
            setSwapping([]);

            await heapify(i, 0);
        }

        return a;
    };

    // Start sorting
    const startSort = async () => {
        if (sortingRef.current || array.length < 2) return;

        sortingRef.current = true;
        isPausedRef.current = false;

        setIsPaused(false);
        setSorting(true);
        resetHighlights();

        try {
            let result = [...array];

            switch (algorithm) {
                case 'bubble':
                    result = await bubbleSort(array);
                    break;

                case 'selection':
                    result = await selectionSort(array);
                    break;

                case 'insertion':
                    result = await insertionSort(array);
                    break;
            }

            setArray(result);
            setSorted(result.map((_, index) => index));
        } catch (error) {
            console.error('Sorting failed:', error);
            resetHighlights();
        } finally {
            sortingRef.current = false;
            isPausedRef.current = false;

            setSorting(false);
            setIsPaused(false);
            setComparing([]);
            setSwapping([]);
        }
    };

    // Pause / Resume
    const togglePause = () => {
        if (!sortingRef.current) return;

        const next = !isPausedRef.current;

        isPausedRef.current = next;
        setIsPaused(next);
    };

    // Determine box color
    const getBoxColor = (index: number) => {
        if (swapping.includes(index)) return theme.error;
        if (comparing.includes(index)) return theme.warning;
        if (sorted.includes(index)) return theme.success;

        return theme.primary;
    };

    return (
        <View style={styles.container}>

            {/* Input */}
            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    value={input}
                    onChangeText={setInput}
                    placeholder="Enter number"
                    keyboardType="numeric"
                    editable={!sorting}
                />
            </View>

            {/* Array Visualization */}
            <View style={styles.arrayContainer}>
                {array.map((item, index) => {
                    const active =
                        comparing.includes(index) ||
                        swapping.includes(index);

                    return (
                        <Animated.View
                            key={item.id}
                            style={[
                                styles.box,
                                {
                                    backgroundColor: getBoxColor(index),
                                    transform: [
                                        {
                                            scale: active ? scaleAnim : 1,
                                        },
                                    ],
                                },
                            ]}
                        >
                            <Text style={styles.boxText}>
                                {item.value}
                            </Text>
                        </Animated.View>
                    );
                })}
            </View>

            {/* Legend */}
            <View style={styles.legendContainer}>
                <View style={styles.legendItem}>
                    <View
                        style={[
                            styles.legendDot,
                            { backgroundColor: theme.warning },
                        ]}
                    />
                    <Text style={[styles.legendText, { color: theme.textSecondary }]}>
                        Comparing
                    </Text>
                </View>

                <View style={styles.legendItem}>
                    <View
                        style={[
                            styles.legendDot,
                            { backgroundColor: theme.error },
                        ]}
                    />
                    <Text style={[styles.legendText, { color: theme.textSecondary }]}>
                        Swapping
                    </Text>
                </View>

                <View style={styles.legendItem}>
                    <View
                        style={[
                            styles.legendDot,
                            { backgroundColor: theme.success },
                        ]}
                    />
                    <Text style={[styles.legendText, { color: theme.textSecondary }]}>
                        Sorted
                    </Text>
                </View>
            </View>

            {/* Array Controls */}
            <View style={styles.buttonContainer}>
                <Pressable
                    onPress={addElement}
                    style={[styles.button, sorting && styles.buttonDisabled]}
                    disabled={sorting}
                >
                    <Text style={styles.buttonText}>Add Element</Text>
                </Pressable>

                <Pressable
                    onPress={clearArray}
                    style={[styles.button, sorting && styles.buttonDisabled]}
                    disabled={sorting}
                >
                    <Text style={styles.buttonText}>Clear Array</Text>
                </Pressable>

                <Pressable
                    onPress={randomizeArray}
                    style={[styles.button, sorting && styles.buttonDisabled]}
                    disabled={sorting}
                >
                    <Text style={styles.buttonText}>Random</Text>
                </Pressable>
                <Pressable
                    onPress={() => mergeSort(array)}
                    style={[styles.button, sorting && styles.buttonDisabled]}
                    disabled={sorting}
                >
                    <Text style={styles.buttonText}>Merge Sort</Text>
                </Pressable>
                <Pressable
                    onPress={() => quickSort(array)}
                    style={[styles.button, sorting && styles.buttonDisabled]}
                    disabled={sorting}
                >
                    <Text style={styles.buttonText}>Quick Sort</Text>
                </Pressable>
                <Pressable
                    onPress={() => heapSort(array)}
                    style={[styles.button, sorting && styles.buttonDisabled]}
                    disabled={sorting}
                >
                    <Text style={styles.buttonText}>Heap Sort</Text>
                </Pressable>

            </View>

            {/* Algorithm Controls */}
            <View style={styles.buttonContainer}>
                {(['bubble', 'selection', 'insertion'] as Algorithm[]).map(
                    (algo) => (
                        <Pressable
                            key={algo}
                            onPress={() => setAlgorithm(algo)}
                            style={[
                                styles.button,
                                algorithm === algo && styles.buttonActive,
                                sorting && styles.buttonDisabled,
                            ]}
                            disabled={sorting}
                        >
                            <Text style={styles.buttonText}>
                                {algo.charAt(0).toUpperCase() + algo.slice(1)} Sort
                            </Text>
                        </Pressable>
                    )
                )}

                <Pressable
                    onPress={togglePause}
                    style={[
                        styles.button,
                        sorting && styles.buttonActive,
                        !sorting && styles.buttonDisabled,
                    ]}
                    disabled={!sorting}
                >
                    <Text style={styles.buttonText}>
                        {isPaused ? 'Resume' : 'Pause'}
                    </Text>
                </Pressable>

                <Pressable
                    onPress={startSort}
                    style={[
                        styles.button,
                        styles.sortButton,
                        (sorting || array.length < 2) && styles.buttonDisabled,
                    ]}
                    disabled={sorting || array.length < 2}
                >
                    <Text style={styles.buttonText}>
                        {sorting ? 'Sorting...' : 'Start Sort'}
                    </Text>
                </Pressable>
            </View>
        </View>
    );
};

const getStyles = (theme: any) =>
    StyleSheet.create({
        container: {
            flex: 1,
            padding: 20,
            justifyContent: 'center',
            alignItems: 'center',
        },

        inputContainer: {
            width: '100%',
            marginBottom: 8,
        },

        input: {
            borderWidth: 1,
            borderColor: theme.border,
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 10,
            marginBottom: 16,
            width: '100%',
            backgroundColor: theme.background,
            color: theme.text,
            fontSize: 16,
        },

        arrayContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 16,
            flexWrap: 'wrap',
            justifyContent: 'center',
        },

        box: {
            width: 45,
            height: 45,
            borderRadius: 8,
            margin: 4,
            justifyContent: 'center',
            alignItems: 'center',
            elevation: 3,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.2,
            shadowRadius: 3,
        },

        boxText: {
            color: 'white',
            fontWeight: 'bold',
            fontSize: 14,
        },

        legendContainer: {
            flexDirection: 'row',
            marginBottom: 20,
            gap: 16,
        },

        legendItem: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
        },

        legendDot: {
            width: 12,
            height: 12,
            borderRadius: 6,
        },

        legendText: {
            fontSize: 12,
            fontWeight: '500',
        },

        buttonContainer: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'center',
            marginBottom: 8,
        },

        button: {
            paddingVertical: 10,
            paddingHorizontal: 16,
            borderRadius: 10,
            backgroundColor: theme.primary,
            margin: 6,
            minWidth: 100,
            alignItems: 'center',
        },

        buttonActive: {
            backgroundColor: theme.secondary,
            borderWidth: 2,
            borderColor: theme.primary,
        },

        sortButton: {
            backgroundColor: theme.success,
        },

        buttonDisabled: {
            opacity: 0.5,
        },

        buttonText: {
            color: 'white',
            fontWeight: '600',
        },
    });

export default SortingVisual;

