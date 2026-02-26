import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'USPS Label Automation',
    description: 'Automated USPS Click-N-Ship label creation with Google Sheets integration',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
