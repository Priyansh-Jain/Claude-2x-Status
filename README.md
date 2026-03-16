# Claude 2x Status Dashboard

![Claude 2x Status Dashboard Preview](https://github.com/user-attachments/assets/placeholder)

A live, beautifully designed dashboard tracking Anthropic's **Claude March 2026 Usage Promotion**. This Next.js application provides realtime tracking of exactly when the 2x usage limits are active, tailored precisely to your local timezone.

From March 13 to March 27, 2026, Claude usage limits are doubled during off-peak hours (outside 8 AM–2 PM ET strictly on weekdays). This tool automatically translates that temporal window into your local timezone and provides an elegant 24-hour timeline visualization.

---

## ✨ Features

- **Real-Time 2x Status**: Instantly see a giant, satisfying "YES" or "NO" corresponding to the current promotional status.
- **Client-Side Timezone Math**: The countdown and the timeline are safely calculated on the client to avoid server-side hydration mismatches.
- **24-Hour Timeline Bar**: A sleek, custom visualizer showing the exact 24-hour cycle map. 
  - 🟩 **Green**: Off-peak hours (2x Usage Active)
  - 🟧 **Orange**: Peak hours (Standard Usage) 
- **Local Time Mapping**: Automatically detects your browser's timezone (`Intl.DateTimeFormat().resolvedOptions().timeZone`) and accurately shifts the 8 AM–2 PM ET window.
- **Anthropic Brand Theme**: Implemented with precision using Tailwind CSS, sporting Anthropic's dark mode aesthetic, layout nuances, and their dual-font pairing (Poppins & Lora).

## 🛠 Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router, Turbopack)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Time/Dates**: [Day.js](https://day.js.org/) (with `utc` and `timezone` plugins)
- **Fonts**: `next/font/google` (Poppins + Lora)
- **Icons/UI**: Pure HTML/CSS SVG rendering
- **Language**: TypeScript

## 🚀 Getting Started

To run the application locally on your machine:

1. **Clone the repository** (or download the source code):
   ```bash
   git clone <your-repo-url>
   cd claude2x
   ```

2. **Install node dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Open in Browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

> **Note**: If you previously had the application cached via an old service worker, the application contains a fail-safe script in `layout.tsx` that will automatically unregister any stale service workers.

## 📅 Promotion Details

As per the [Official Documentation](https://support.claude.com/en/articles/14063676-claude-march-2026-usage-promotion):

- **Window**: March 13, 2026 — March 27, 2026
- **Peak Hours**: 8 AM to 2 PM Eastern Time (ET) on Weekdays.
- **Off-Peak**: All other times on weekdays, and 24 hours a day on weekends.
- **Eligible Plans**: Free, Pro, Max, and Team.
- **Supported Platforms**: Claude, Cowork, Claude Code, Claude for Excel, Claude for PowerPoint.

---

<p align="center">
  Liked it? Follow: <a href="https://x.com/priyansh0327">@priyansh0327</a>
</p>
