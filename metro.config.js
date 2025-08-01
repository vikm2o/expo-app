const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Exclude the frontend directory
config.resolver.blacklistRE = /frontend\/.*/;

module.exports = config;