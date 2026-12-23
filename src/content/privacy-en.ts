import type { PrivacySection } from './privacy'

/**
 * English version of the privacy policy (JQ-015, Fase 7). Same structure as `privacy.ts` (same sections, items and
 * order; `privacy.test.ts` checks it). When the Spanish text changes, update this one and `PRIVACY_EN_UPDATED`.
 */
export const PRIVACY_EN_UPDATED = '23 December 2026'

export const PRIVACY_EN_SECTIONS: PrivacySection[] = [
  {
    title: 'In short',
    paragraphs: [
      'Jaque works without an account: if you do not sign in, all your progress stays on your device and none of it reaches us (except an anonymous error report if the app crashes). There are no ads and no analytics or tracking tools, and we do not sell or share your data.',
    ],
  },
  {
    title: 'What data we process',
    paragraphs: ['Only what the features you turn on need:'],
    items: [
      'Account (optional): your email address, to send you the sign-in link or to identify you if you sign in with Google. It creates a profile with a display name taken from the part of your email before the @ (or from your Google account name).',
      'Synced progress (account only): lessons, solved puzzles and their rating, review cards, opening repertoire, mistakes to review, settings, XP, streak, records and achievements.',
      'Lichess and Chess.com accounts (optional): the username you connect. Your public games are downloaded from Lichess or Chess.com and analysed on your device; games are not uploaded to our servers, only the linked username if you have an account (and your latest games, if you choose to share them with your friends). With Lichess, the permission you grant is used only to learn your username and is revoked straight away.',
      'Reminders (optional, with an account): if you turn on push notifications, we store your browser notification subscription, your time zone and the times you want the reminders.',
      "Friends (optional, with an account): by joining Friends you agree that the people you add each other with can see the name you choose, your level, your weekly figures (XP, days, lessons and puzzles), your estimated Elo, your brilliant moves, when your Elo (on Jaque, Lichess or Chess.com) or level goes up, your achievements and your last 300 games: username and rating of both players, date, time control, result, moves and, if you have analysed them, the grade of each move. You add each other with a link or a code: whoever has it can add you, so share it only with people you choose. If you were already using Friends, they only see what you turned on. You can stop sharing at any time in Friends › Privacy: it is deleted straight away.",
      'Error reports (automatic, with or without an account): if the app crashes, it sends a technical report with the error message and stack, the screen you were on and the app version; at most 5 per session. It carries no email, no identifier of yours and no progress data, and we do not store your IP address with it.',
    ],
  },
  {
    title: 'What we use it for',
    paragraphs: [
      'So you can sign in, keep the same progress on all your devices, import and analyse your games and get the reminders you choose. Error reports are used only to find and fix bugs. We use the data for nothing else: no advertising, no commercial profiling and no automated decisions.',
      'The legal basis is the performance of the service you ask for when you create the account and, for reminders, your consent, which you can withdraw by turning them off in Progress → Reminders.',
    ],
  },
  {
    title: 'Where it is stored',
    paragraphs: [
      'The account, synced progress, notification subscriptions and error reports are stored in Supabase, on servers in the European Union (Frankfurt, Germany). The web app is served from Cloudflare Pages, which, like any web server, receives your IP address when you download it. What you save without an account stays in your browser or app storage.',
    ],
  },
  {
    title: 'How long',
    paragraphs: [
      'For as long as you keep the account. Deleting it immediately removes your profile, your synced progress and your notification subscriptions. Error reports are deleted automatically after 30 days. Data on your device stays there until you delete it from Account or uninstall the app.',
    ],
  },
  {
    title: 'Your rights',
    paragraphs: [
      'Under the General Data Protection Regulation (GDPR) you can access, correct, delete or take your data to another service, and object to or restrict its processing. From the app itself, in Account → Your data:',
      'For any other request, use the contact email shown on the app’s store listing. You can also complain to the data protection authority of your country (in Spain, the AEPD).',
    ],
    items: [
      'Export progress: downloads a file with what is stored on this device. If you use several devices, sync first so everything is included.',
      'Delete account: removes your account and all your progress in the cloud and on the device.',
      'Delete data on this device (no account): removes everything stored on it.',
    ],
  },
]
