// Test component to showcase responsive behavior
import React, { useState, useEffect } from 'react';
import { View, Text, Dimensions, StyleSheet } from 'react-native';
import { getBreakpoints, getResponsiveConfig } from './utils/responsive';

const ResponsiveTestComponent: React.FC = () => {
    const [screenInfo, setScreenInfo] = useState(getBreakpoints());
    const [config, setConfig] = useState(getResponsiveConfig());

    useEffect(() => {
        const subscription = Dimensions.addEventListener('change', () => {
            setScreenInfo(getBreakpoints());
            setConfig(getResponsiveConfig());
        });

        return () => subscription?.remove();
    }, []);

    const getDeviceType = () => {
        if (screenInfo.isDesktop) return '💻 Desktop';
        if (screenInfo.isTablet) return '📋 Tablet';
        if (screenInfo.isLargePhone) return '📱 Large Phone';
        if (screenInfo.isMediumPhone) return '📱 Medium Phone';
        if (screenInfo.isSmallPhone) return '📱 Small Phone';
        return '❓ Unknown';
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>📐 Responsive System Debug</Text>
            
            <View style={styles.infoCard}>
                <Text style={styles.label}>Device Type:</Text>
                <Text style={styles.value}>{getDeviceType()}</Text>
            </View>

            <View style={styles.infoCard}>
                <Text style={styles.label}>Screen Dimensions:</Text>
                <Text style={styles.value}>
                    {screenInfo.width} × {screenInfo.height}
                </Text>
            </View>

            <View style={styles.infoCard}>
                <Text style={styles.label}>Responsive Config:</Text>
                <Text style={styles.configText}>
                    • Grid Columns: {config.gridColumns}{'\n'}
                    • Content Padding: {config.contentPadding}px{'\n'}
                    • Header Size: {config.headerSize}px{'\n'}
                    • Sidebar Width: {config.sidebarWidth.expanded}px
                </Text>
            </View>

            <View style={styles.breakpointGrid}>
                <View style={[styles.breakpointItem, screenInfo.isSmallPhone && styles.active]}>
                    <Text style={styles.breakpointLabel}>📱 Small Phone</Text>
                    <Text style={styles.breakpointRange}>{'< 375px'}</Text>
                </View>
                
                <View style={[styles.breakpointItem, screenInfo.isMediumPhone && !screenInfo.isSmallPhone && styles.active]}>
                    <Text style={styles.breakpointLabel}>📱 Medium Phone</Text>
                    <Text style={styles.breakpointRange}>375px - 414px</Text>
                </View>
                
                <View style={[styles.breakpointItem, screenInfo.isLargePhone && !screenInfo.isMediumPhone && styles.active]}>
                    <Text style={styles.breakpointLabel}>📱 Large Phone</Text>
                    <Text style={styles.breakpointRange}>414px - 768px</Text>
                </View>
                
                <View style={[styles.breakpointItem, screenInfo.isTablet && !screenInfo.isLargePhone && styles.active]}>
                    <Text style={styles.breakpointLabel}>📋 Tablet</Text>
                    <Text style={styles.breakpointRange}>768px - 1024px</Text>
                </View>
                
                <View style={[styles.breakpointItem, screenInfo.isDesktop && styles.active]}>
                    <Text style={styles.breakpointLabel}>💻 Desktop</Text>
                    <Text style={styles.breakpointRange}>{'> 1024px'}</Text>
                </View>
            </View>

            <Text style={styles.instruction}>
                🔄 Resize your window or rotate device to see breakpoints change
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#f5f5f5',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 20,
        color: '#333',
    },
    infoCard: {
        backgroundColor: 'white',
        padding: 15,
        borderRadius: 8,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#555',
        marginBottom: 5,
    },
    value: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1b62fc',
    },
    configText: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
    },
    breakpointGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginVertical: 20,
    },
    breakpointItem: {
        backgroundColor: 'white',
        padding: 12,
        borderRadius: 8,
        minWidth: 120,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#e0e0e0',
    },
    active: {
        borderColor: '#1b62fc',
        backgroundColor: '#f0f7ff',
    },
    breakpointLabel: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    breakpointRange: {
        fontSize: 10,
        color: '#666',
    },
    instruction: {
        fontSize: 14,
        textAlign: 'center',
        color: '#888',
        fontStyle: 'italic',
        marginTop: 20,
    },
});

export default ResponsiveTestComponent;
