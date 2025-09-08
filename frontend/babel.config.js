module.exports = function(api) {
    api.cache(true);
    return {
        presets: ['babel-preset-expo'],
        plugins: [
            'react-native-reanimated/plugin',
            [
                'module-resolver', {
                    root: ['./'],
                    alias:{
                        '@': './SRC',
                        '@/components': './SRC/components',
                        '@/screens': './SRC/screens',
                        '@/services': './SRC/services',
                        '@/types': './SRC/types',
                        '@/utils': './SRC/utils',
                        '@/contexts': './SRC/contexts',
                        '@/navigation': './SRC/navigation',
                        '@/styles': './SRC/styles',
                    },                },
            ],
        ],
    };
};