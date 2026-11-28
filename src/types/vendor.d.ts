// Local-only type stubs. @supabase/supabase-js and react-hook-form ARE in
// package.json and install on Vercel, but are NOT present in this VM's shared
// node_modules farm, so local tsc needs these declarations. Do NOT edit — the
// real SDK types apply on Vercel/CI. Runtime behaviour is unchanged.
declare module "@supabase/supabase-js" {
  export function createClient(
    url: string,
    key: string,
    options?: Record<string, unknown>,
  ): any;
  export type SupabaseClient = any;
  export type PostgrestError = any;
}

declare module "react-hook-form" {
  export const useForm: any;
  export const Controller: any;
  export const FormProvider: any;
  export const useFormContext: any;
  export type SubmitHandler<T = any> = (data: T) => void | Promise<void>;
  export type FieldValues = Record<string, any>;
}
