import './globals.css'

export const metadata = {
  title: 'CaAS Healthy',
  description: 'Platform Kesehatan',
}

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  )
}