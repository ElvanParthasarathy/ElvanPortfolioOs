import React from "react";
import { useStore } from "~/shared/stores";

const TextFileViewer = () => {
  const textFileViewerData = useStore((state) => state.textFileViewerData);

  return (
    <div className="w-full h-full bg-white dark:bg-[#1e1e1e] overflow-y-auto custom-scrollbar p-5">
      <div className="w-full max-w-3xl mx-auto flex flex-col gap-4 pb-4 transition-all duration-300">
        {textFileViewerData && (
          <div 
            className="richtext-content text-gray-800 dark:text-gray-300 text-[13.5px] leading-[1.6] transition-all duration-300"
            dangerouslySetInnerHTML={{ __html: textFileViewerData.content || "" }} 
          />
        )}
      </div>
    </div>
  );
};

export default TextFileViewer;
