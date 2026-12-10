module.exports = function (api) {
	api.cache(true);
	return {
		// babel-preset-expo already handles `export * as ns` syntax and adds the
		// react-native-worklets (Reanimated 4) plugin automatically.
		presets: ["babel-preset-expo"],
		plugins: ["react-native-paper/babel"],
	};
};
