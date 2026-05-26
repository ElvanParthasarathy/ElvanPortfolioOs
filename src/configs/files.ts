export type FileType = "folder" | "image" | "document" | "audio" | "video" | "app";

export interface FileData {
  id: string;
  name: string;
  type: FileType;
  size?: string;
  dateModified: string;
  icon?: string;
  parentId?: string; // root if null/undefined
}

export const mockFiles: FileData[] = [
  // Root Folders
  { id: "desktop", name: "Desktop", type: "folder", dateModified: "2026-05-20" },
  { id: "documents", name: "Documents", type: "folder", dateModified: "2026-05-21" },
  { id: "downloads", name: "Downloads", type: "folder", dateModified: "2026-05-22" },
  { id: "music", name: "Music", type: "folder", dateModified: "2026-05-23" },
  { id: "pictures", name: "Pictures", type: "folder", dateModified: "2026-05-24" },
  { id: "videos", name: "Videos", type: "folder", dateModified: "2026-05-25" },

  // Files in Desktop
  { id: "resume", name: "Resume.pdf", type: "document", size: "1.2 MB", dateModified: "2026-05-18", parentId: "desktop" },
  { id: "todo", name: "TODO.txt", type: "document", size: "4 KB", dateModified: "2026-05-25", parentId: "desktop" },

  // Files in Documents
  { id: "project-plan", name: "Project_Plan.docx", type: "document", size: "2.5 MB", dateModified: "2026-05-21", parentId: "documents" },
  { id: "budget", name: "Budget_2026.xlsx", type: "document", size: "150 KB", dateModified: "2026-05-15", parentId: "documents" },

  // Files in Downloads
  { id: "installer", name: "AppInstaller.dmg", type: "app", size: "250 MB", dateModified: "2026-05-22", parentId: "downloads" },
  { id: "receipt", name: "Receipt.pdf", type: "document", size: "45 KB", dateModified: "2026-05-20", parentId: "downloads" },

  // Files in Music
  { id: "song1", name: "Chill_Vibes.mp3", type: "audio", size: "5.4 MB", dateModified: "2026-05-23", parentId: "music" },
  { id: "podcast", name: "Tech_Podcast_Ep1.m4a", type: "audio", size: "45.1 MB", dateModified: "2026-05-22", parentId: "music" },

  // Files in Pictures
  { id: "vacation1", name: "Beach.jpg", type: "image", size: "3.2 MB", dateModified: "2026-05-24", parentId: "pictures" },
  { id: "vacation2", name: "Mountain.png", type: "image", size: "4.8 MB", dateModified: "2026-05-24", parentId: "pictures" },
  
  // Files in Videos
  { id: "vlog", name: "Vlog_01.mp4", type: "video", size: "1.2 GB", dateModified: "2026-05-25", parentId: "videos" },
];
