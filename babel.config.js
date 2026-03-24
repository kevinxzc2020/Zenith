module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      "react-native-reanimated/plugin", // 必须确保这一行在最后，用于处理 FPS 动画
    ],
  };
};
