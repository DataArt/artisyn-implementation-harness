declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<object, object, unknown>;
  export default component;
}

// GraphExplorer.vue is assembled from `<template src>`/`<script src>`/
// `<style src>` (see GraphExplorer/GraphExplorer.vue's own comment) — a
// plain `<script src="./script.ts">` block, not `<script setup>`, so its
// file exports Options-API-shaped `{ setup() {...} }` component options
// rather than a default-exported component directly; `*.vue`'s shim above
// still covers the outer `.vue` import site correctly.
