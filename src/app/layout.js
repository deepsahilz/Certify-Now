import './globals.css'

export const metadata = {
  title: 'CertifyNow V2',
  description: 'Premium Certificate Management System',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  )
}
