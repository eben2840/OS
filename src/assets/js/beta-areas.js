// Shared by the feedback form and the results page.
export const API = 'https://gqkxhvprzwbhgfuhwszg.supabase.co/rest/v1';
export const KEY = 'sb_publishable_erx7te2alTPfd8xo32Qp-Q_8Eseiig9';
export const HEADERS = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' };

export const AREAS = [
  ['signup', 'Sign up and login', 'Creating your account and signing in, including Google or Apple.'],
  ['onboarding', 'Welcome screens', 'The first screens you saw when you opened the app.'],
  ['home', 'Home', 'The main screen: featured courses and finding your way around.'],
  ['courses', 'Courses and lessons', 'Browsing courses, opening a course, and watching lessons.'],
  ['learning', 'My Learning', 'Your progress, completed lessons and certificates.'],
  ['favorites', 'Favorites', 'Saving courses and finding them again.'],
  ['notes', 'Notes', 'Writing and reading your own notes.'],
  ['reviews', 'Course reviews', 'Reading ratings and writing a review.'],
  ['tracker', 'Ostomy Tracker', 'The tracker dashboard and its quick actions.'],
  ['supplies', 'Supplies', 'Adding supplies, quantities and low-stock alerts.'],
  ['changes', 'Pouch change log', 'Logging a pouch change and seeing your history.'],
  ['output', 'Output tracking', 'Logging output and viewing statistics.'],
  ['reminders', 'Reminders', 'Setting reminders and receiving notifications.'],
  ['profile', 'Profile and settings', 'Your account details and app settings.'],
  ['premium', 'Premium and payment', 'The subscription screen and paying for Premium.'],
  ['design', 'Look and feel', 'How the app looks, reads and feels to use.'],
  ['speed', 'Speed and stability', 'Loading times, freezes and crashes.'],
];

export const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
