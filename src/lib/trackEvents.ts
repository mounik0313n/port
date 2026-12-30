// Tool events counted in admin → Analytics. Only these names are accepted by /api/track.
export const TRACK_EVENTS = {
  "resume:pdf": "Résumé: Download PDF",
  "resume:json": "Résumé: Export JSON",
  "cover:pdf": "Cover letter: Save as PDF",
  "cover:download": "Cover letter: Download text",
  "pdf:merge": "PDF merger: file saved",
  "flowchart:export": "Flowchart: image exported",
  "citation:doi": "Citation: DOI lookup",
  "roadmap:print": "Roadmap: printed / PDF",
  "share:whatsapp": "Share: WhatsApp",
  "share:linkedin": "Share: LinkedIn",
  "share:copy": "Share: copy link",
  "share:native": "Share: phone share sheet",
} as const;
export type TrackEvent = keyof typeof TRACK_EVENTS;
export const isTrackEvent = (e: string): e is TrackEvent => e in TRACK_EVENTS;
