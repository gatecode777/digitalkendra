// Keeps the notification checks out of the `npm run dev` terminal. Other requests are still logged.
module.exports = {
  devIndicators: false,
  // Rewrites apply only when no file matches, so a local public/qr.png still wins.
  async rewrites() {
    return [{ source: '/qr.png', destination: '/api/qr' }];
  },
  logging: {
    incomingRequests: {
      ignore: [/\/api\/notifications/]
    }
  }
};
