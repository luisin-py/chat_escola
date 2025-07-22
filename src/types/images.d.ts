declare module '*.png' {
  const value: string;
  export default value;
}

declare interface ImportMetaEnv {
  readonly VITE_WEBHOOK_URL: string;
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_API_KEY: string;
}

declare interface ImportMeta {
  readonly env: ImportMetaEnv;
} 