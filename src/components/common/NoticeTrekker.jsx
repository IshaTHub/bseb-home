import React from 'react';

// Premium, bootstrap-themed, accessible notice marquee
const NoticeTrekker = ({ notices = [] }) => {
  if (!Array.isArray(notices) || notices.length === 0) return null;

  // You can switch to any Bootstrap icon or custom emoji here
const renderedNotices = notices.map((notice, idx) => (
  <span key={`notice-${idx}`} className="d-inline-block fw-semibold me-5" style={{ fontSize: "1.1em", letterSpacing: 0.2 }}>
    <span className="me-2" aria-hidden="true">📣</span>
    <span>{notice}</span>
  </span>
));

const duplicatedNotices = notices.map((notice, idx) => (
  <span key={`notice-dup-${idx}`} className="d-inline-block fw-semibold me-5" style={{ fontSize: "1.1em", letterSpacing: 0.2 }}>
    <span className="me-2" aria-hidden="true">📣</span>
    <span>{notice}</span>
  </span>
));

const fullTrack = [...renderedNotices, ...duplicatedNotices];


  return (
    <section
      className="position-relative w-100"
      aria-live="polite"
      aria-label="Important Notices"
      style={{ marginTop: '4em' }}
    >
      <div
        className="notice-marquee-premium bg-warning-subtle border-bottom border-warning-subtle text-warning-emphasis py-2 shadow-sm"
        tabIndex={0}
        onMouseEnter={e => {
          e.currentTarget.querySelector('.marquee-track').style.animationPlayState = 'paused';
        }}
        onMouseLeave={e => {
          e.currentTarget.querySelector('.marquee-track').style.animationPlayState = 'running';
        }}
        onFocus={e => {
          e.currentTarget.querySelector('.marquee-track').style.animationPlayState = 'paused';
        }}
        onBlur={e => {
          e.currentTarget.querySelector('.marquee-track').style.animationPlayState = 'running';
        }}
        style={{
          overflow: 'hidden',
          minHeight: 42,
          borderRadius: 0,
          background: 'rgba(254,246,215,0.93)',
          fontWeight: 500,
        }}
      >
        <div className="marquee-wrapper position-relative" style={{ width: "100%", overflow: "hidden" }}>
          <div
            className="marquee-track"
            style={{
              display: 'inline-flex',
              whiteSpace: 'nowrap',
              animation: 'marquee-scroll 25s linear infinite',
              minHeight: 32,
              alignItems: "center",
            }}
          >
            {fullTrack}
          </div>
          {/* Fade start/end gradient overlays */}
          <div className="marquee-fade-start d-none d-sm-block"></div>
          <div className="marquee-fade-end d-none d-sm-block"></div>
        </div>
        <style>{`
          .notice-marquee-premium { position: relative; z-index: 4; }
          .marquee-track:focus { outline: none; }
          @keyframes marquee-scroll {
            0% { transform: translateX(0%); }
            100% { transform: translateX(-50%); }
          }
          .marquee-fade-start, .marquee-fade-end {
            position: absolute; top:0; bottom:0; width:64px;
            z-index:9; pointer-events: none;
          }
          .marquee-fade-start {
            left:0;
            background: linear-gradient(to right, #fff9da 78%, rgba(255,255,255,0) 97%);
          }
          .marquee-fade-end {
            right:0;
            background: linear-gradient(to left, #fff9da 78%, rgba(255,255,255,0) 97%);
          }
        `}</style>
      </div>
    </section>
  );
};

export default NoticeTrekker;
