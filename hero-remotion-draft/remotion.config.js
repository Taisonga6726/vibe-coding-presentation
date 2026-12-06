const {Config} = require('@remotion/cli/config');

Config.setPublicDir('../assets');
Config.overrideWebpackConfig(config => ({
  ...config,
  module: {
    ...config.module,
    rules: [...config.module.rules, {test: /\.html$/, type: 'asset/source'}],
  },
}));