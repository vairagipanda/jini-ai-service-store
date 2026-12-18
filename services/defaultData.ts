import { Blog, Product, SiteSettings, User, UserRole } from '../types';

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'ai-support-agent',
    name: 'AI Customer Support Agent',
    category: 'AI Agents',
    price: 1499,
    shortDescription: '24/7 autonomous support bot that resolves tickets, answers FAQs, and escalates complex cases.',
    description:
      'Deploy a trained AI Customer Support Agent across your website and WhatsApp. Connects to your knowledge base, handles multi-turn conversations, and logs every resolution automatically.',
    imageUrl: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80',
    offerDetails: 'Most Popular',
    discountCode: 'JINI20',
    isHot: true
  },
  {
    id: 'lead-qualification-bot',
    name: 'Lead Qualification & CRM Sync',
    category: 'Automation Scripts',
    price: 999,
    shortDescription: 'Automatically qualify inbound leads, enrich profiles, and sync directly to your CRM.',
    description:
      'Eliminate manual lead sorting. This automation pipeline captures form submissions, scores intent using AI, drafts personalized follow-ups, and updates HubSpot, Notion, or Google Sheets in real time.',
    imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80',
    offerDetails: 'Save 30%',
    isHot: true
  },
  {
    id: 'content-generation-engine',
    name: 'Content Generation Engine',
    category: 'AI Agents',
    price: 799,
    shortDescription: 'Generate on-brand blogs, social posts, and product copy on autopilot.',
    description:
      'A complete AI content studio pre-configured with brand-voice templates, SEO keyword structuring, and multi-channel scheduling exports.',
    imageUrl: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=900&q=80',
    discountCode: 'CREATOR15',
    isHot: true
  },
  {
    id: 'process-automation-suite',
    name: 'Process Automation Suite',
    category: 'Automation Scripts',
    price: 1999,
    shortDescription: 'End-to-end workflow templates for invoicing, Slack alerts, and Drive backups.',
    description:
      'Includes 15+ production-ready automation scripts connecting Slack, Google Drive, Gmail, and Notion. Save 20+ hours every week on repetitive operational tasks.',
    imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
    offerDetails: 'Pro Bundle'
  },
  {
    id: 'data-analytics-copilot',
    name: 'Data Analytics Copilot',
    category: 'Data Analysis Tools',
    price: 1299,
    shortDescription: 'Turn raw spreadsheets and JSON exports into executive dashboards and insights.',
    description:
      'Upload CSV or JSON datasets and ask questions in plain English. Generates KPI summaries, anomaly alerts, and clean visual reports.',
    imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
    discountCode: 'DATA10'
  },
  {
    id: 'canva-pro-annual',
    name: 'Canva Pro (1 Year)',
    category: 'Design Tools',
    price: 499,
    shortDescription: 'Full access to Canva Pro, Magic Studio AI, background remover, and brand kits.',
    description:
      'Unlock unlimited premium templates, Magic Resize, AI image generation, and team brand kits for 12 months with instant digital activation.',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=900&q=80',
    offerDetails: 'Best Value'
  }
];

export const DEFAULT_USERS: User[] = [
  { id: '1', name: 'Demo User', phoneNumber: '9876543210', role: UserRole.USER, createdAt: '2026-01-01', purchases: [] },
  { id: '2', name: 'JINI Admin', phoneNumber: '9999999999', role: UserRole.ADMIN, createdAt: '2026-01-01', purchases: [] }
];

export const DEFAULT_BLOGS: Blog[] = [
  {
    id: '1',
    title: 'From Manual Work to 10x Faster Operations',
    excerpt: 'How growing teams automate customer support, lead qualification, and save 20+ hours every week.',
    content:
      'Modern teams are replacing repetitive manual handoffs with lightweight AI agents and automated JSON pipelines. By connecting intake forms, WhatsApp notifications, and cloud storage, businesses cut response times from hours to seconds.',
    date: '2026-10-15T10:00:00Z',
    imageUrl: 'https://images.unsplash.com/photo-1639322537228-f710d846310a?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: '2',
    title: 'Offline-First Cloud Sync with Google Drive JSON',
    excerpt: 'Eliminating network latency using local cache memory and automatic FIFO sync queues.',
    content:
      'When apps rely solely on live cloud round-trips, users feel every millisecond of delay. By reading from local cache memory and queuing writes until Google Drive confirms persistence, apps stay instant even when the internet drops.',
    date: '2026-11-02T10:00:00Z',
    imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80'
  }
];

export const DEFAULT_SETTINGS: SiteSettings = {
  heroTitle: 'Turn ideas into <span class="gradient-text-aurora">automated</span> growth.',
  heroDescription:
    'We design and provide custom AI systems, automation tools, and premium software subscriptions that save time, reduce costs, and unlock new opportunities.'
};
