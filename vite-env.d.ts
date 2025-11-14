/// <reference types="vite/client" />

// Fix: Add type definitions for `process.env.API_KEY` by augmenting the NodeJS.ProcessEnv interface.
// This merges with existing type definitions for `process.env` instead of redeclaring `process`,
// which was causing a conflict. This variable is injected by Vite's `define` config.
declare namespace NodeJS {
  interface ProcessEnv {
    API_KEY: string;
  }
}
