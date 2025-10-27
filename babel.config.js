module.exports = function (api) {
  api.cache(true);
  let plugins = [];

  // Only use react-native-reanimated/plugin as it includes worklets functionality
  plugins.push('react-native-reanimated/plugin');

  return {
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],

    plugins,
  };
};
