import './globals.css';

export const metadata = {
  title: 'Kev Alert',
  description: 'Galaga-inspired CISA KEV dashboard',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="stars"></div>
        {children}
      </body>
    </html>
  );
}
