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
  setAboutMeDocPhotoLink: (v) => set(() => ({ aboutMeDocPhotoLink: v }))
});
