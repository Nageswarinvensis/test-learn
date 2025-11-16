import "./globals.css";
import AuthProvider from "../components/AuthProvider";
import Navigation from "../components/Navigation";

export const metadata = {
  title: 'Invensis Learning',
  description: 'Global training platform',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Navigation />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
