import React, { useEffect, useRef, useState } from "react";
import PortfolioApp from "~/portfolio/PortfolioApp";

interface PortfolioWindowProps {
  width?: number;
}

// The design is built for this width — below this we scale down
const BASE_WIDTH = 900;

const PortfolioWindow: React.FC<PortfolioWindowProps> = () => {
  return (
    <div className="w-full h-full bg-transparent overflow-hidden" style={{ position: "relative", containerType: "inline-size" }}>
      <PortfolioApp embedded />
    </div>
  );
};

export default PortfolioWindow;
