
export interface WGEARecord {
  id: string;
  date: string;
  department: string;
  description: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  category: string;
}

export interface KnowledgeItem {
  id: string;
  topic: string;
  content: string;
  link?: string;
}

export interface HighlightItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  details: string;
  galleryUrl?: string;
  docLink?: string;
}

export interface DocumentItem {
  id: number | string;
  title: string;
  type: string;
  size: string;
  date: string;
  category: string;
  url?: string;
}

export interface CalendarEvent {
  id: string;
  days: number[];
  month: number; 
  year: number;
  title: string;
  location: string;
  time: string;
  type: 'start' | 'visit' | 'deadline' | 'meeting';
  featured?: boolean;
  link?: string;
}

export interface FocusAreaItem {
  id: number | string;
  title: string;
  desc: string;
  icon: string;
  color: string;
  stats: string;
  image: string;
  type: string;
  link?: string;
  imagePosition?: string;
}

export type Language = 'TH' | 'EN';

export type AiMode = 'visual' | 'anomaly' | 'assistant';

export interface ChatLogSource {
  title: string;
  url: string;
}

export interface ChatLogItem {
  id: string;
  timestamp: string;
  sender: 'user' | 'ai';
  message: string;
  evidenceUrl?: string;
  sources?: ChatLogSource[];
}

export interface UsageStats {
  pageViews: number;
  aiInteractions: number;
  docDownloads: number;
  activeUsers: number;
  topicPopularity: { topic: string; count: number }[];
  contentPopularity: { name: string; count: number; type: 'video' | 'image' | 'text' | 'doc' }[];
  categoryInteractions: Record<string, number>;
  viewTrend: { date: string; views: number; ai: number }[];
}

export interface Translations {
  title: string;
  subtitle: string;
  navHome: string;
  navFocusAreas: string;
  navDocs: string;
  navCalendar: string;
  navData: string;
  addRecord: string;
  editRecord: string;
  publish: string;
  delete: string;
  save: string;
  cancel: string;
  deptLabel: string;
  descLabel: string;
  amountLabel: string;
  statusLabel: string;
  categoryLabel: string;
  successPublish: string;
  addHighlight: string;
  highlightTitle: string;
  highlightDesc: string;
  highlightImage: string;
  highlightDetails: string;
  highlightGallery: string;
  viewGallery: string;
  dataTab: string;
  gasUrlLabel: string;
  gasUrlPlaceholder: string;
  syncNow: string;
  syncSuccess: string;
  syncError: string;
  docTitle: string;
  docSubtitle: string;
  calTitle: string;
  addDoc: string;
  docName: string;
  docType: string;
  docCategory: string;
  addEvent: string;
  eventTitle: string;
  eventLocation: string;
  eventTime: string;
  eventType: string;
  chatWelcome: string;
  chatWelcomeVisual: string;
  chatWelcomeAnomaly: string;
  chatWelcomeAssistant: string;
  chatPlaceholder: string;
  aiCapDesc: string;
  aiPowered: string;
  aiCap1Title: string;
  aiCap1Desc: string;
  aiCap2Title: string;
  aiCap2Desc: string;
  aiCap3Title: string;
  aiCap3Desc: string;
  aiCap4Title: string;
  aiCap4Desc: string;
  surveyTitle: string;
  surveyArea: string;
  surveyUnitSqM: string;
  surveyUnitRai: string;
  surveyUnitHectare: string;
  surveyPoints: string;
  surveyExport: string;
  surveySearchPlaceholder: string;
  surveyStartDraw: string;
  surveyClear: string;
}
