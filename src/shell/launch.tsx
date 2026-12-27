import { createContext, useContext } from 'react';
export const LaunchCtx = createContext<{ justLaunched: boolean }>({ justLaunched: false });
export const useLaunch = () => useContext(LaunchCtx);
