import React from "react";
import SettingsIcon from '@mui/icons-material/Settings';
import FolderSpecialIcon from '@mui/icons-material/FolderSpecial';
import ContactMailIcon from '@mui/icons-material/ContactMail';
import WidgetsIcon from '@mui/icons-material/Widgets';

import SettingsEditor from "~/components/apps/admin/SettingsEditor";
import FileManagerEditor from "~/components/apps/admin/editors/FileManagerEditor";
import AdminTextEditorApp from "~/components/apps/admin/editors/AdminTextEditorApp";
import ContactMeEditor from "~/components/apps/admin/editors/ContactMeEditor";
import AdminImageCropper from "~/components/apps/admin/editors/AdminImageCropper";
import CropIcon from '@mui/icons-material/Crop';
import { appdrawerApps } from "~/configs";
import userConfig from "~/configs/user";

const IconWrapper = ({ children, bg }: { children: React.ReactNode, bg: string }) => (
  <div className={`w-full h-full rounded-2xl flex items-center justify-center text-white shadow-lg border border-white/20 ${bg}`}>
    <div className="w-[60%] h-[60%] flex items-center justify-center drop-shadow-md">
      {children}
    </div>
  </div>
);

import defaultApps from "~/configs/apps";
const zoomerApp = defaultApps.find((a: any) => a.id === "zoomer");
const adminApps: any[] = [
  {
    id: "appdrawer",
    title: "App Drawer",
    desktop: false,
    show: true,
    img: "/img/icons/appdrawer.png",
    iconComponent: <IconWrapper bg="bg-gradient-to-br from-blue-400 to-indigo-600"><WidgetsIcon sx={{ fontSize: 32 }} /></IconWrapper>,
    content: null
  },
  ...(zoomerApp ? [zoomerApp] : []),
  {
    id: "admin-settings",
    title: "System Settings",
    desktop: true,
    show: true,
    width: 860,
    height: 500,
    img: "/img/icons/settings.png",
    iconComponent: <IconWrapper bg="bg-gradient-to-br from-slate-600 to-slate-900"><SettingsIcon sx={{ fontSize: 32 }} /></IconWrapper>,
    bgClassName: "bg-white dark:bg-[#1e1e1e]",
    content: <SettingsEditor />
  },
  {
    id: "admin-filemanager",
    title: "File Manager Editor",
    desktop: true,
    show: true,
    width: 800,
    height: 600,
    img: "/img/icons/folder.png",
    iconComponent: <IconWrapper bg="bg-gradient-to-br from-cyan-400 to-blue-600"><FolderSpecialIcon sx={{ fontSize: 32 }} /></IconWrapper>,
    bgClassName: "bg-white dark:bg-[#1e1e1e]",
    content: <FileManagerEditor />
  },
  {
    id: "admin-contactme",
    title: "Contact Me Editor",
    desktop: true,
    show: true,
    width: 700,
    height: 500,
    img: "/img/icons/mail.png",
    iconComponent: <IconWrapper bg="bg-gradient-to-br from-fuchsia-500 to-purple-700"><ContactMailIcon sx={{ fontSize: 32 }} /></IconWrapper>,
    bgClassName: "bg-white dark:bg-[#1e1e1e]",
    content: <ContactMeEditor />
  },
  {
    id: "admin-text-editor",
    title: "Rich Text Editor",
    desktop: false,
    show: false,
    width: 800,
    height: 600,
    img: "/img/icons/about_me_doc.svg",
    bgClassName: "bg-white dark:bg-[#1a1a1a]",
    content: <AdminTextEditorApp />
  },
  {
    id: "admin-image-cropper",
    title: "Image Cropper",
    desktop: true,
    show: true,
    width: 800,
    height: 600,
    img: "/img/icons/image_processed.png",
    iconComponent: <IconWrapper bg="bg-gradient-to-br from-orange-400 to-red-500"><CropIcon sx={{ fontSize: 32 }} /></IconWrapper>,
    bgClassName: "bg-white dark:bg-[#1e1e1e]",
    content: <AdminImageCropper />
  }
];

export default adminApps;
