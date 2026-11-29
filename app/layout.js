import { GeistSans } from 'geist/font/sans'; // or mono

import "./globals.css";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { ThemeProvider } from "./components/ThemeProvider";
import SnowOverlay from "./components/SnowOverlay";

export const metadata = {
  title: "Ashib Ullah | Portfolio",
  description: "Portfolio website of Ashib Ullah",
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('theme');
    if (saved === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased" style={{ fontFamily: GeistSans }}>
        <ThemeProvider>
          <SnowOverlay />
          <Navbar />
          {children}
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
