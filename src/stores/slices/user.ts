import type { StateCreator } from "zustand";

export interface UserSlice {
  typoraMd: string;
  setTyporaMd: (v: string) => void;
  faceTimeImages: {
    [date: string]: string;
  };
  addFaceTimeImage: (v: string) => void;
  delFaceTimeImage: (k: string) => void;
  resumeLink: string;
  setResumeLink: (v: string) => void;
  aboutMeLink: string;
  setAboutMeLink: (v: string) => void;
  aboutMeText: string;
  setAboutMeText: (v: string) => void;
  languagesKnownText: string;
  setLanguagesKnownText: (v: string) => void;
  educationText: string;
  setEducationText: (v: string) => void;
  aboutMeDocPhotoLink: string;
  setAboutMeDocPhotoLink: (v: string) => void;
  contactEmail: string;
  setContactEmail: (v: string) => void;
  contactGithub: string;
  setContactGithub: (v: string) => void;
  contactLinkedin: string;
  setContactLinkedin: (v: string) => void;
  contactPhone: string;
  setContactPhone: (v: string) => void;
  contactAddress: string;
  setContactAddress: (v: string) => void;
  contactText: string;
  setContactText: (v: string) => void;
  settingsTab: string;
  setSettingsTab: (v: string) => void;
  pdfLink: string;
  setPdfLink: (v: string) => void;
  pdfTitle: string;
  setPdfTitle: (v: string) => void;
  pdfOrientation: string;
  setPdfOrientation: (v: string) => void;
  fileManager: any;
  setFileManager: (v: any) => void;
  adminEditingText: any;
  setAdminEditingText: (v: any) => void;
  textFileViewerData: any;
  setTextFileViewerData: (v: any) => void;
  imageViewerLink: string;
  setImageViewerLink: (v: string) => void;
  imageViewerTitle: string;
  setImageViewerTitle: (v: string) => void;
  imageViewerOrientation: string;
  setImageViewerOrientation: (v: string) => void;
}

export const createUserSlice: StateCreator<UserSlice> = (set) => ({
  typoraMd: "",
  setTyporaMd: (v) => set(() => ({ typoraMd: v })),
  faceTimeImages: {},
  addFaceTimeImage: (v) =>
    set((state) => {
      const images = state.faceTimeImages;
      images[+new Date()] = v;
      return { faceTimeImages: images };
    }),
  delFaceTimeImage: (k) =>
    set((state) => {
      const images = state.faceTimeImages;
      delete images[k];
      return { faceTimeImages: images };
    }),
  resumeLink: "",
  setResumeLink: (v) => set(() => ({ resumeLink: v })),
  aboutMeLink: "",
  setAboutMeLink: (v) => set(() => ({ aboutMeLink: v })),
  aboutMeText: "",
  setAboutMeText: (v) => set(() => ({ aboutMeText: v })),
  languagesKnownText: "",
  setLanguagesKnownText: (v) => set(() => ({ languagesKnownText: v })),
  educationText: "",
  setEducationText: (v) => set(() => ({ educationText: v })),
  aboutMeDocPhotoLink: "",
  setAboutMeDocPhotoLink: (v) => set(() => ({ aboutMeDocPhotoLink: v })),
  contactEmail: "jaiprakashpartha@gmail.com",
  setContactEmail: (v) => set(() => ({ contactEmail: v })),
  contactGithub: "https://github.com/elvanparthasarathy",
  setContactGithub: (v) => set(() => ({ contactGithub: v })),
  contactLinkedin: "https://linkedin.com/in/jaiprakashpartha",
  setContactLinkedin: (v) => set(() => ({ contactLinkedin: v })),
  contactPhone: "+91 93451 28797",
  setContactPhone: (v) => set(() => ({ contactPhone: v })),
  contactAddress: "Arani, Tamil Nadu - 632317\n(Currently in Chennai)",
  setContactAddress: (v) => set(() => ({ contactAddress: v })),
  contactText: "Open to new opportunities and interesting conversations.",
  setContactText: (v) => set(() => ({ contactText: v })),
  settingsTab: "about",
  setSettingsTab: (v) => set(() => ({ settingsTab: v })),
  pdfLink: "",
  setPdfLink: (v) => set(() => ({ pdfLink: v })),
  pdfTitle: "Document Viewer",
  setPdfTitle: (v) => set(() => ({ pdfTitle: v })),
  pdfOrientation: "horizontal",
  setPdfOrientation: (v) => set(() => ({ pdfOrientation: v })),
  fileManager: {
    _isLoaded: false,
    folders: {
      'certifications': { id: 'certifications', name: 'Certifications', parentId: 'root', isProtected: true }
    },
    files: {
      'skills': { id: 'skills', name: 'Skills.txt', type: 'text', content: '', parentId: 'root', isProtected: true },
      'papers': { id: 'papers', name: 'Papers & Presentations.txt', type: 'text', content: '', parentId: 'root', isProtected: true },
      'workshops': { id: 'workshops', name: 'Workshops & Events.txt', type: 'text', content: '', parentId: 'root', isProtected: true }
    }
  },
  setFileManager: (v) => set(() => ({ fileManager: v })),
  adminEditingText: null,
  setAdminEditingText: (v) => set(() => ({ adminEditingText: v })),
  textFileViewerData: null,
  setTextFileViewerData: (v) => set(() => ({ textFileViewerData: v })),
  imageViewerLink: "",
  setImageViewerLink: (v) => set(() => ({ imageViewerLink: v })),
  imageViewerTitle: "Image Viewer",
  setImageViewerTitle: (v) => set(() => ({ imageViewerTitle: v })),
  imageViewerOrientation: "horizontal",
  setImageViewerOrientation: (v) => set(() => ({ imageViewerOrientation: v }))
});
