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
  contactText: "I am always excited to discuss new projects, creative ideas, or engineering solutions. Feel free to reach out directly.",
  setContactText: (v) => set(() => ({ contactText: v })),
  settingsTab: "about",
  setSettingsTab: (v) => set(() => ({ settingsTab: v }))
});
