import React from "react";
import SettingsEditor from "~/components/apps/admin/SettingsEditor";
import ProfileEditor from "~/components/apps/admin/ProfileEditor";
import ExperienceEditor from "~/components/apps/admin/ExperienceEditor";
import EducationEditor from "~/components/apps/admin/EducationEditor";
import SkillsEditor from "~/components/apps/admin/SkillsEditor";
import { appdrawerApps } from "~/configs";
import userConfig from "~/configs/user";

// Import the main OS settings app
import defaultApps from "~/configs/apps";
const baseSettingsApp = defaultApps.find((a: any) => a.id === "settings");
const settingsApp = baseSettingsApp ? { ...baseSettingsApp, img: "/img/icons/settings.png" } : null;

const adminApps: any[] = [
  {
    id: "appdrawer",
    title: "App Drawer",
    desktop: false,
    show: true,
    img: "/img/icons/appdrawer.png",
    content: null
  },
  settingsApp, // Inject the main OS Theme/Settings App
  {
    id: "admin-settings",
    title: "System Settings",
    desktop: true,
    show: true,
    width: 860,
    height: 500,
    img: "/img/icons/settings.png",
    content: <SettingsEditor />
  },
  {
    id: "profile",
    title: "Profile",
    desktop: true,
    show: true,
    width: 860,
    height: 500,
    img: "/img/icons/profile.png",
    content: <ProfileEditor />
  },
  {
    id: "experience",
    title: "Experience",
    desktop: true,
    show: true,
    width: 860,
    height: 500,
    img: "/img/icons/experience.png",
    content: <ExperienceEditor />
  },
  {
    id: "education",
    title: "Education",
    desktop: true,
    show: true,
    width: 860,
    height: 500,
    img: "/img/icons/education.png",
    content: <EducationEditor />
  },
  {
    id: "skills",
    title: "Skills",
    desktop: true,
    show: true,
    width: 860,
    height: 500,
    img: "/img/icons/skills.png",
    content: <SkillsEditor />
  }
];

export default adminApps;
