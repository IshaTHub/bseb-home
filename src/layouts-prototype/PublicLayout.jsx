// src/layouts/PublicLayout.jsx
import React from 'react';  
import Footer from '../components/layout/Footer';
import PublicHeader from './PublicHeader'; // Keep path clean
import NoticeTrekker from '../components/layout/NoticeTrekker';

const PublicLayout = ({ children }) => {
  const notices = [
    "🚧 Server maintenance at 10 PM",
    "🚀 New version deployed!",
    "🎉 Don't miss our upcoming features",
    "🔒 Security patch released",
    "⚡ Performance improvements applied"
  ];

  return (
    <div className="d-flex flex-column min-vh-100 bg-light animated-bg">
      {/* Header */}
      <PublicHeader />

      {/* Notice Trekker (Marquee) */}
      <div>
        <NoticeTrekker notices={notices} />
      </div>

      {/* Main Content */}
      <main className="flex-grow-1 d-flex align-items-center justify-content-center py-5">
        {children}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default PublicLayout;
