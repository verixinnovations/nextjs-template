export const CookieStore = {
  async set(key: string, value: string, days = 7): Promise<void> {
    await cookieStore.set({
      name: key,
      value,
      path: '/',
      sameSite: 'strict',
      expires: Date.now() + days * 24 * 60 * 60 * 1000,
    });
  },

  async get(key: string): Promise<string> {
    const item = await cookieStore.get(key);
    return item?.value ?? '';
  },

  async remove(key: string): Promise<void> {
    await cookieStore.delete({ name: key, path: '/' });
  },

  async removeAll(): Promise<void> {
    const allCookies = await cookieStore.getAll();
    await Promise.all(
      allCookies.map((cookie) => {
        if (cookie.name) {
          cookieStore.delete({ name: cookie.name, path: '/' });
        }
      })
    );
  },
};
