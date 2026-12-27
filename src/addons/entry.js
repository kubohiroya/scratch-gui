import {getHostIntegration} from './hooks';

const runAddons = () => {
    const started = import(/* webpackChunkName: "addons" */ './api');
    getHostIntegration()?.watchAddonStartup?.(started);
};

export default runAddons;
