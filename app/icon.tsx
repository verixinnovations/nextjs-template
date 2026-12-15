import { ImageResponse } from 'next/og';

import { APP_INITIAL } from '@/constants/constant';

export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

/** Favicon, generated from the app name initial. */
export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 8,
        backgroundColor: '#4f46e5',
        color: '#ffffff',
        fontSize: 22,
        fontWeight: 700,
        fontFamily: 'sans-serif',
      }}
    >
      {APP_INITIAL}
    </div>,
    size
  );
}
