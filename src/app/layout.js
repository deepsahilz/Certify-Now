import localFont from 'next/font/local'
import './globals.css'

const sohne = localFont({
  src: [
    {
      path: '../../public/fonts/TestSohneBreit-Regular.otf',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../public/fonts/TestSohneBreit-Black.otf',
      weight: '900',
      style: 'normal',
    },
  ],
  variable: '--font-sohne',
})

export const metadata = {
  title: 'CertifyNow',
  description: 'Premium Certificate Issuance & Management System',
  icons: {
    icon: '/images/certifynow.ico',
    shortcut: '/images/certifynow.png',
    apple: '/images/certifynow.png',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={sohne.variable}>
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  )
}
