import { ImageResponse } from 'next/og';

import { APP_CONSTANTS, APP_INITIAL } from '@/constants/constant';

export const alt = APP_CONSTANTS.APP_NAME;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/**
 * Default Open Graph image, generated at build time from the app name.
 * Override per route by exporting an `opengraph-image.tsx` in that segment,
 * or by passing `image` to `buildMetadata()`.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#4f46e5',
        color: '#ffffff',
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          display: 'flex',
          width: 120,
          height: 120,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 28,
          backgroundColor: '#ffffff',
          color: '#4f46e5',
          fontSize: 72,
          fontWeight: 700,
        }}
      >
        {APP_INITIAL}
      </div>
      <div style={{ marginTop: 32, fontSize: 64, fontWeight: 700 }}>
        {APP_CONSTANTS.APP_NAME}
      </div>
    </div>,
    size
  );
}
