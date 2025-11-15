import "./globals.css";

export const metadata = {
  title: 'Invensis Learning',
  description: 'Global training platform',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
