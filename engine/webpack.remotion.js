module.exports = {
  resolve: {
    alias: {
      three: 'three',
    },
    fallback: {
      canvas: false,
    },
  },
  module: {
    rules: [
      {
        test: /\.m?js$/,
        type: 'javascript/auto',
      },
    ],
  },
  externals: {
    canvas: 'commonjs canvas',
  },
  experiments: {
    topLevelAwait: true,
  },
};