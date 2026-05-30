import { appBarHeight } from "~/shared/utils";
import type { AppsData } from "~/shared/types";
import LegacyPortfolio from "~/features/projects/LegacyPortfolio";
import NeramLegacyV1 from "~/features/projects/NeramLegacyV1";
import NeramStudent from "~/features/projects/NeramStudent";
import NeramAdmin from "~/features/projects/NeramAdmin";
import ElvanLegacy from "~/features/projects/ElvanLegacy";
import Elvan from "~/features/projects/Elvan";
import FileManager from "~/features/system-apps/FileManager";
import MyFilesMobile from "~/features/system-apps/MyFilesMobile";
import Settings from "~/features/system-apps/Settings";
import Zoomer from "~/features/system-apps/Zoomer";
import Chrome from "~/features/system-apps/Chrome";
import ResumeApp from "~/features/portfolio/Resume";
import AboutMeApp from "~/features/portfolio/AboutMe";
import LanguagesKnownApp from "~/features/portfolio/LanguagesKnown";
import EducationApp from "~/features/portfolio/Education";
import MeImageApp from "~/features/portfolio/MeImage";
import Mozhika from "~/features/system-apps/Mozhika";
import ContactMeApp from "~/features/portfolio/ContactMe";
import PdfViewerApp from "~/features/system-apps/PdfViewer";
import TextFileViewer from "~/features/system-apps/TextFileViewer";
import ImageViewerApp from "~/features/system-apps/ImageViewer";

const apps: AppsData[] = [
  {
    id: "me-image",
    title: "me.jpg",
    desktop: false,
    hideInDrawer: true,
    width: 450,
    height: 600,
    minWidth: 350,
    minHeight: 466,
    x: -350,
    y: 20,
    show: false,
    img: "img/icons/me_image.svg",
    bgClassName: "bg-[#efefef] dark:bg-[#1e1e1e]",
    content: <MeImageApp />,
  },
  {
    id: "about-me",
    title: "About me",
    desktop: false,
    hideInDrawer: true,
    width: 420,
    height: 660,
    minWidth: 350,
    minHeight: 466,
    x: 350,
    y: 20,
    show: false,
    img: "img/icons/about_me_doc.svg",
    bgClassName: "bg-white dark:bg-[#1e1e1e]",
    content: <AboutMeApp />,
  },
  {
    id: "text-file-viewer",
    title: "Text Document",
    desktop: false,
    hideInDrawer: true,
    autoHeight: true,
    width: 420,
    height: 660,
    minWidth: 350,
    minHeight: 466,
    x: 350,
    y: 20,
    show: false,
    img: "img/icons/about_me_doc.svg",
    bgClassName: "bg-white dark:bg-[#1e1e1e]",
    content: <TextFileViewer />,
  },
  {
    id: "languages-known",
    title: "Languages known",
    desktop: false,
    hideInDrawer: true,
    autoHeight: true,
    width: 350,
    height: 300,
    minWidth: 300,
    minHeight: 200,
    x: 450,
    y: 150,
    show: false,
    img: "img/icons/about_me_doc.svg",
    bgClassName: "bg-white dark:bg-[#1e1e1e]",
    content: <LanguagesKnownApp />,
  },
  {
    id: "education",
    title: "Education",
    desktop: false,
    hideInDrawer: true,
    autoHeight: true,
    width: 420,
    height: 660,
    minWidth: 350,
    minHeight: 466,
    x: 410,
    y: 80,
    show: false,
    img: "img/icons/about_me_doc.svg",
    bgClassName: "bg-white dark:bg-[#1e1e1e]",
    content: <EducationApp />,
  },
  {
    id: "resume",
    title: "Resume.pdf",
    desktop: false,
    hideInDrawer: true,
    width: 550,
    height: 780,
    minWidth: 400,
    minHeight: 566,
    show: false,
    img: "img/icons/resume_doc.svg",
    bgClassName: "bg-white dark:bg-[#1e1e1e]",
    content: <ResumeApp />,
  },

  {
    id: "pdf-viewer",
    title: "Document Viewer",
    desktop: false,
    hideInDrawer: true,
    width: 800,
    height: 600,
    minWidth: 500,
    minHeight: 400,
    show: false,
    img: "img/icons/resume_doc.svg", // Reusing PDF icon
    bgClassName: "bg-white dark:bg-[#1e1e1e]",
    content: <PdfViewerApp />,
  },
  {
    id: "image-viewer",
    title: "Image Viewer",
    desktop: false,
    hideInDrawer: true,
    width: 800,
    height: 600,
    minWidth: 400,
    minHeight: 300,
    show: false,
    img: "img/icons/me_image.svg",
    bgClassName: "bg-[#efefef] dark:bg-[#1e1e1e]",
    content: <ImageViewerApp />,
  },
  {
    id: "zoomer",
    title: "Icon Zoomer",
    desktop: false,
    hideInDrawer: true,
    width: 600,
    height: 500,
    show: false,
    y: -20,
    img: "img/icons/NOTES.webp",
    bgClassName: "bg-white dark:bg-[#1e1e1e]",
    content: <Zoomer />,
  },
  {
    id: "appdrawer",
    title: "AppDrawer",
    desktop: false,
    img: "img/icons/appdrawer.png",
  },
  {
    id: "files",
    title: "My Files",
    desktop: true,
    width: 860,
    height: 550,
    show: true,
    y: -40,
    img: "img/icons/image_processed.png",
    bgClassName: "bg-white dark:bg-[#1e1e1e]",
    content: <FileManager />,
  },
  {
    id: "myfilesmobile",
    title: "Myfilesmobile",
    desktop: true,
    width: 380,
    height: 700,
    minWidth: 320,
    minHeight: 400,
    show: true,
    img: "img/icons/image_processed.png",
    bgClassName: "bg-white dark:bg-[#121212]",
    content: <MyFilesMobile />,
  },




  {
    id: "mozhika",
    title: "Notes",
    desktop: true,
    width: 600,
    height: 580,
    y: -20,
    img: "img/icons/NOTES_processed.png",
    bgClassName: "bg-white dark:bg-[#1e1e1e]",
    content: <Mozhika />,
  },
  {
    id: "chrome",
    title: "Google Chrome",
    desktop: true,
    width: 1024,
    height: 650,
    minWidth: 400,
    minHeight: 400,
    x: -20,
    max: true,
    img: "img/icons/chrome.svg",
    bgClassName: "bg-white dark:bg-[#323639]",
    content: <Chrome />,
  },
  {
    id: "terminal",
    title: "Terminal",
    desktop: true,
    img: "img/icons/terminal_circle.png",
    bgClassName: "bg-[#1E1E1E]",
    forceDarkMode: true,
    content: <Terminal />,
  },
  {
    id: "contact-me",
    title: "Contact Me",
    desktop: false,
    width: 650,
    height: 380,
    minWidth: 500,
    minHeight: 350,
    show: false,
    img: "img/icons/Samsung_Contacts_OUI7.svg",
    bgClassName: "bg-white dark:bg-[#121212]",
    content: <ContactMeApp />,
  },
];

export default apps;
