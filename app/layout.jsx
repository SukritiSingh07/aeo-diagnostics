import './globals.css';

export const metadata = {
  title: 'AEO Diagnostic',
  description: 'Check if your product is recommended by AI models',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
