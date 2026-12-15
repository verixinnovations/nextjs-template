# Auth

Login, session persistence, and the profile page.

## Layers

| Piece          | File                                                                                                                                                                            | Role                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Typed envelope | `lib/utils/api.types.ts`                                                                                                                                                        | `ApiResponse<T>`, `IResponse<T>`                        |
| HTTP           | `services/api.service.ts`                                                                                                                                                       | `run<T>(…)` → `Promise<ApiResponse<T>>`. Never throws   |
| Domain calls   | `services/auth.service.ts`                                                                                                                                                      | `login`, `getProfile`, `logout`                         |
| Schemas        | `lib/validators/auth.validator.ts`                                                                                                                                              | zod: `loginSchema`, `userSchema`, `updateProfileSchema` |
| Types          | `types/auth.d.ts`                                                                                                                                                               | `User`, `LoginSchema`, `LoginResponse`                  |
| Query keys     | `lib/query-keys.ts`                                                                                                                                                             | `queryKeys.auth.profile`                                |
| Hooks          | `lib/hooks/useLogin.hook.ts`, `useProfile.hook.ts`, `useLogout.hook.ts`                                                                                                         | Mutations + query                                       |
| Store          | `stores/auth.ts`                                                                                                                                                                | Persisted user mirror (zustand `persist`)               |
| Guard          | `components/AuthGuard.tsx`                                                                                                                                                      | Redirects to `/login` without a session                 |
| Pages          | `app/(auth)/login/page.tsx`, `app/profile/page.tsx`                                                                                                                             | Sign-in and profile                                     |
| Login form     | `app/(auth)/login/page.tsx` — form inlined in the page (client component); HeroUI `TextField`/`Checkbox`/`Link`/`Card`, theme tokens. Metadata lives in `app/(auth)/layout.tsx` |
| Auth shell     | `app/(auth)/layout.tsx` — centred card, brand glow, theme toggle                                                                                                                |

## Typed responses

Every service declares its payload, so `response.data` is typed with no cast:

```ts
// services/auth.service.ts
static async login(payload: LoginSchema) {
  return ApiService.run<LoginResponse>({ method: ApiService.POST, url: '/auth/login', data: payload });
}

// anywhere
const res = await AuthService.login(values); // ApiResponse<LoginResponse>
if (res.success) res.data.accessToken;       // string
```

`ApiResponse<T>` fields: `success`, `data`, `message`, `status` (`-1` = network/timeout), `code`, `error`, `statusText`.

## Login flow

1. RHF + zod validate the form (`loginSchema` in `lib/validators/auth.validator.ts`).
2. `useLogin()` calls `AuthService.login`, throws on `!success`, then validates the payload with `userSchema`.
3. On success it stores tokens via `ApiService.setAccessToken` / `setRefreshToken`, seeds `queryKeys.auth.profile` with the user, and mirrors the user into `useAuth`.
4. The page navigates to `/profile`.

Seeding the profile cache means `/profile` renders immediately and refetches in the background.

## Profile flow

`useProfile()` reads `queryKeys.auth.profile`, fetches `GET /auth/me` (DummyJSON profile endpoint), validates with `userSchema`, and mirrors the result into the store. It is disabled when the store has no user, so public pages never hit the API. The profile card (inlined in `app/profile/page.tsx`) renders avatar, verified badge, role chip, and optional phone/gender/birth-date fields from it.

`AuthGuard` wraps protected pages and redirects when the persisted store has no user. It waits for `hydrated` so a refresh does not bounce a signed-in user.

## Session persistence

| Store       | Where                                                     | Why                                               |
| ----------- | --------------------------------------------------------- | ------------------------------------------------- |
| Tokens      | Cookie Store (`ApiService`, `APP_CONSTANTS.ACCESS_TOKEN`) | Read by the `beforeRequest` hook on every request |
| User        | zustand `persist` → `localStorage['auth-store']`          | Lets chrome render before a fetch resolves        |
| Query cache | TanStack Query                                            | Source of truth for server state                  |

`useLogout()` clears all three in `onSettled`, so the local session is gone even if the server call fails.

## Forms

Forms are `react-hook-form` + `zodResolver`, fields are HeroUI `TextField` / `Input` / `Label` / `Description` / `FieldError`, submitting through `handleSubmit(onValid)`:

```tsx
const {
  register,
  handleSubmit,
  formState: { errors }
} = useForm<LoginFormValues>({
  resolver: zodResolver(loginSchema),
  mode: 'onBlur'
});

<TextField name="username" isInvalid={Boolean(errors.username)} fullWidth>
  <Label htmlFor="username">Username</Label>
  <Input {...register('username')} id="username" autoComplete="username" />
  <FieldError>{errors.username?.message}</FieldError>
</TextField>;
```

zod v4 note: use `z.email()` and `z.url()` — `z.string().email()` / `.url()` are deprecated.
