import React, { useState, useEffect, useRef } from "react";
import { Rnd } from "react-rnd";
import { apps as defaultApps } from "~/shared/configs";
import { useStore } from "~/shared/stores";

interface DesktopIconsProps {
  openApp: (id: string) => void;
  apps?: any[];
}

const CELL_WIDTH = 80;
const CELL_HEIGHT = 90;
const X_OFFSET = 10;
const Y_OFFSET = 10;

export default function DesktopIcons({ openApp, apps: customApps }: DesktopIconsProps) {
  const desktopApps = (customApps || defaultApps).filter((app) => app.desktop !== false && app.id !== "appdrawer");
  
  const [selectedIcons, setSelectedIcons] = useState<string[]>([]);
  const [isDraggingBox, setIsDraggingBox] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [currentPos, setCurrentPos] = useState({ x: 0, y: 0 });
  const [hideIcons, setHideIcons] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [initialDragPos, setInitialDragPos] = useState({ x: 0, y: 0 });
  const [dragDelta, setDragDelta] = useState({ x: 0, y: 0 });
  const [wasDragged, setWasDragged] = useState(false);

  const taskbarSize = useStore((state) => state.taskbarSize);
  const autoArrangeIcons = useStore((state) => state.autoArrangeIcons);
  const alignToGrid = useStore((state) => state.alignToGrid);

  const containerRef = useRef<HTMLDivElement>(null);
  
  const [windowSize, setWindowSize] = useState({ w: window.innerWidth, h: window.innerHeight });

  useEffect(() => {
    const handleResize = () => setWindowSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const getGridPosition = (index: number) => {
    // Top bar is 32px, Taskbar is taskbarSize. The container is this height.
    const containerHeight = (windowSize.h > 0 ? windowSize.h : 800) - 32 - taskbarSize;
    const maxRows = Math.floor(containerHeight / CELL_HEIGHT) || 1;
    const row = index % maxRows;
    const col = Math.floor(index / maxRows);
    return { x: col * CELL_WIDTH + X_OFFSET, y: row * CELL_HEIGHT + Y_OFFSET };
  };

  // Load positions from local storage or generate default grid
  const [iconPositions, setIconPositions] = useState<{ [key: string]: { x: number, y: number } }>(() => {
    const saved = localStorage.getItem("desktop-icon-positions");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const validPositions: { [key: string]: { x: number, y: number } } = {};
        const validIds = new Set(desktopApps.map(app => app.id));
        Object.keys(parsed).forEach(key => {
          if (validIds.has(key)) {
            validPositions[key] = parsed[key];
          }
        });
        
        // Ensure any new apps that aren't in local storage yet get default positions
        let nextNewAppIndex = desktopApps.length;
        desktopApps.forEach((app, index) => {
          if (!validPositions[app.id]) {
            validPositions[app.id] = getGridPosition(index);
          }
        });
        
        return validPositions;
      } catch (e) {}
    }
    
    // Default layout
    const positions: { [key: string]: { x: number, y: number } } = {};
    desktopApps.forEach((app, index) => {
      positions[app.id] = getGridPosition(index);
    });
    return positions;
  });

  // Save to local storage whenever positions change
  useEffect(() => {
    localStorage.setItem("desktop-icon-positions", JSON.stringify(iconPositions));
  }, [iconPositions]);

  // Refresh Event Listener
  useEffect(() => {
    const handleRefresh = () => {
      setHideIcons(true);
      setTimeout(() => {
        setHideIcons(false);
      }, 150);
    };

    window.addEventListener('refresh-desktop-icons', handleRefresh);
    return () => window.removeEventListener('refresh-desktop-icons', handleRefresh);
  }, []);

  // When "Auto arrange icons" is toggled ON, save those auto-positions into state
  // so that if it's turned OFF, the icons retain that layout instead of jumping back.
  useEffect(() => {
    if (autoArrangeIcons) {
      setIconPositions(prev => {
        const newPositions = { ...prev };
        desktopApps.forEach((app, index) => {
          newPositions[app.id] = getGridPosition(index);
        });
        return newPositions;
      });
    }
  }, [autoArrangeIcons, taskbarSize, windowSize.h]); // Re-run if window resizes or taskbar changes

  // When "Align icons to grid" is toggled ON, snap all icons to nearest grid cells
  useEffect(() => {
    if (!alignToGrid || autoArrangeIcons) return;

    setIconPositions(prev => {
      const newPositions: { [key: string]: { x: number, y: number } } = {};
      const occupiedCells = new Set<string>();

      // Sort icons by their current position (top-left first) for deterministic assignment
      const entries = Object.entries(prev).sort(([, a], [, b]) => {
        if (!a || !b) return 0;
        const rowA = Math.round((a.y - Y_OFFSET) / CELL_HEIGHT);
        const rowB = Math.round((b.y - Y_OFFSET) / CELL_HEIGHT);
        if (rowA !== rowB) return rowA - rowB;
        const colA = Math.round((a.x - X_OFFSET) / CELL_WIDTH);
        const colB = Math.round((b.x - X_OFFSET) / CELL_WIDTH);
        return colA - colB;
      });

      for (const [id, pos] of entries) {
        if (!pos) continue;
        let col = Math.max(0, Math.round((pos.x - X_OFFSET) / CELL_WIDTH));
        let row = Math.max(0, Math.round((pos.y - Y_OFFSET) / CELL_HEIGHT));
        let cellKey = `${col},${row}`;

        // If this cell is already taken, spiral outward to find a free one
        if (occupiedCells.has(cellKey)) {
          let found = false;
          for (let radius = 1; radius < 30 && !found; radius++) {
            for (let dr = -radius; dr <= radius && !found; dr++) {
              for (let dc = -radius; dc <= radius && !found; dc++) {
                if (Math.abs(dr) !== radius && Math.abs(dc) !== radius) continue;
                const tc = col + dc;
                const tr = row + dr;
                if (tc < 0 || tr < 0) continue;
                const testKey = `${tc},${tr}`;
                if (!occupiedCells.has(testKey)) {
                  col = tc;
                  row = tr;
                  cellKey = testKey;
                  found = true;
                }
              }
            }
          }
        }

        occupiedCells.add(cellKey);
        newPositions[id] = {
          x: col * CELL_WIDTH + X_OFFSET,
          y: row * CELL_HEIGHT + Y_OFFSET
        };
      }

      return newPositions;
    });
  }, [alignToGrid, autoArrangeIcons]);

  useEffect(() => {
    const handleMouseUp = () => {
      setIsDraggingBox(false);
    };
    const handleMouseMoveWindow = (e: MouseEvent) => {
      setCurrentPos({ x: e.clientX, y: e.clientY });
    };

    if (isDraggingBox) {
      window.addEventListener("mouseup", handleMouseUp);
      window.addEventListener("mousemove", handleMouseMoveWindow);
    }
    return () => {
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("mousemove", handleMouseMoveWindow);
    };
  }, [isDraggingBox]);

  useEffect(() => {
    if (!isDraggingBox) return;

    // Calculate selection box mathematically
    const left = Math.min(startPos.x, currentPos.x);
    const top = Math.min(startPos.y, currentPos.y);
    const right = Math.max(startPos.x, currentPos.x);
    const bottom = Math.max(startPos.y, currentPos.y);

    const newSelected: string[] = [];

    desktopApps.forEach((app, index) => {
      const pos = autoArrangeIcons ? getGridPosition(index) : (iconPositions[app.id] || { x: 0, y: 0 });
      if (pos) {
        // Calculate the physical bounding box of the icon for intersection
        const iconLeft = pos.x;
        const iconTop = pos.y + 32; // account for container padding if any, though we use top absolute so no padding
        const iconRight = iconLeft + 76;
        const iconBottom = iconTop + 84;

        if (
          !(
            iconLeft > right ||
            iconRight < left ||
            iconTop > bottom ||
            iconBottom < top
          )
        ) {
          newSelected.push(app.id);
        }
      }
    });

    setSelectedIcons(newSelected);
  }, [currentPos, isDraggingBox, startPos, iconPositions, desktopApps, autoArrangeIcons]);

  const handleMouseDown = (e: React.MouseEvent) => {
    // Only trigger drag box if clicking directly on the empty container background
    if (e.target === containerRef.current) {
      // Don't start drag if the context menu is open
      const contextMenu = document.getElementById('desktop-context-menu');
      if (contextMenu) return;

      if (e.button === 0) { // Left click
        setIsDraggingBox(true);
        setStartPos({ x: e.clientX, y: e.clientY });
        setCurrentPos({ x: e.clientX, y: e.clientY });
        setSelectedIcons([]);
      } else {
        setSelectedIcons([]); // Clear selection on right click
      }
    }
  };



  const handleIconMouseDown = (e: React.MouseEvent, id: string) => {
    if (e.ctrlKey || e.metaKey) {
      setSelectedIcons((prev) =>
        prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
      );
    } else {
      if (!selectedIcons.includes(id)) {
        setSelectedIcons([id]);
      }
    }
  };

  const handleIconMouseUp = (e: React.MouseEvent, id: string) => {
    if (!e.ctrlKey && !e.metaKey && selectedIcons.includes(id) && !wasDragged) {
      setSelectedIcons([id]);
    }
  };

  const handleIconDoubleClick = (e: React.MouseEvent, id: string, link?: string) => {
    e.stopPropagation();
    if (link) {
      window.open(link, "_blank", "noreferrer");
    } else {
      openApp(id);
    }
    setSelectedIcons([]);
  };

  const renderSelectionBox = () => {
    if (!isDraggingBox) return null;
    const left = Math.min(startPos.x, currentPos.x);
    const top = Math.min(startPos.y, currentPos.y);
    const width = Math.abs(currentPos.x - startPos.x);
    const height = Math.abs(currentPos.y - startPos.y);

    return (
      <div
        className="fixed z-50 bg-blue-500/20 border border-blue-500/50 pointer-events-none"
        style={{
          left,
          top,
          width,
          height,
        }}
      />
    );
  };

  return (
    <div
      id="desktop-icons-container"
      ref={containerRef}
      className="absolute w-full z-0 select-none overflow-hidden"
      onMouseDown={handleMouseDown}
      style={{ top: '32px', height: `calc(100vh - 32px - ${taskbarSize}px)` }}
    >
      {desktopApps.map((app, index) => {
        const targetPos = autoArrangeIcons ? getGridPosition(index) : (iconPositions[app.id] || { x: 0, y: 0 });
        const isBeingDragged = draggingId === app.id;
        const isSelected = selectedIcons.includes(app.id);
        const isMultiDrag = draggingId && selectedIcons.includes(draggingId) && selectedIcons.length > 1;
        const activeDelta = (isSelected && !isBeingDragged && isMultiDrag) ? dragDelta : { x: 0, y: 0 };
        
        const displayX = targetPos.x + activeDelta.x;
        const displayY = targetPos.y + activeDelta.y;

        return (
          <Rnd
            key={app.id}
            bounds="parent"
            position={{ x: displayX, y: displayY }}
            enableResizing={false}
            disableDragging={autoArrangeIcons}
            onDragStart={(e, d) => {
              setDraggingId(app.id);
              setInitialDragPos({ x: d.x, y: d.y });
              setDragDelta({ x: 0, y: 0 });
              setWasDragged(false);
            }}
            onDrag={(e, d) => {
              setWasDragged(true);
              if (selectedIcons.includes(app.id)) {
                setDragDelta({ x: d.x - initialDragPos.x, y: d.y - initialDragPos.y });
              }
            }}
            onDragStop={(e, d) => {
              // Only apply to all if the dragged item is selected
              const itemsToMove = (selectedIcons.includes(app.id) && selectedIcons.length > 1) 
                ? selectedIcons 
                : [app.id];

              setIconPositions(prev => {
                const newPositions = { ...prev };
                const occupiedCells = new Set<string>();
                
                const containerWidth = containerRef.current?.clientWidth || window.innerWidth;
                const containerHeight = containerRef.current?.clientHeight || (window.innerHeight - 32 - taskbarSize);
                const maxX = Math.max(0, containerWidth - 76);
                const maxY = Math.max(0, containerHeight - 84);
                const maxCol = Math.max(0, Math.floor(maxX / CELL_WIDTH));
                const maxRow = Math.max(0, Math.floor(maxY / CELL_HEIGHT));
                
                if (alignToGrid && !autoArrangeIcons) {
                  // Register non-moving icons
                  Object.entries(newPositions).forEach(([id, pos]) => {
                    if (!itemsToMove.includes(id) && pos) {
                      const c = Math.max(0, Math.round((pos.x - X_OFFSET) / CELL_WIDTH));
                      const r = Math.max(0, Math.round((pos.y - Y_OFFSET) / CELL_HEIGHT));
                      occupiedCells.add(`${c},${r}`);
                    }
                  });
                }
                
                // Calculate the delta to apply
                let safeDeltaX = dragDelta.x;
                let safeDeltaY = dragDelta.y;
                
                // If it's a single item drag, we trust d.x and d.y from Rnd more than dragDelta
                if (itemsToMove.length === 1) {
                  const basePos = prev[app.id] || { x: 0, y: 0 };
                  safeDeltaX = d.x - basePos.x;
                  safeDeltaY = d.y - basePos.y;
                }
                
                // Only clamp the entire group's movement in FREE drag mode so they don't pile up.
                // In GRID mode, let them hit the edge and squish, the spiral search will naturally arrange them.
                if (!alignToGrid) {
                  itemsToMove.forEach(itemId => {
                    const basePos = prev[itemId] || { x: 0, y: 0 };
                    if (basePos.x + safeDeltaX < 0) safeDeltaX = -basePos.x;
                    if (basePos.x + safeDeltaX > maxX) safeDeltaX = maxX - basePos.x;
                    if (basePos.y + safeDeltaY < 0) safeDeltaY = -basePos.y;
                    if (basePos.y + safeDeltaY > maxY) safeDeltaY = maxY - basePos.y;
                  });
                }

                itemsToMove.forEach(itemId => {
                  const basePos = prev[itemId] || { x: 0, y: 0 };
                  let finalX = basePos.x + safeDeltaX;
                  let finalY = basePos.y + safeDeltaY;
                  
                  if (alignToGrid && !autoArrangeIcons) {
                    let col = Math.max(0, Math.min(maxCol, Math.round((finalX - X_OFFSET) / CELL_WIDTH)));
                    let row = Math.max(0, Math.min(maxRow, Math.round((finalY - Y_OFFSET) / CELL_HEIGHT)));
                    let cellKey = `${col},${row}`;
                    
                    if (occupiedCells.has(cellKey)) {
                      let found = false;
                      for (let radius = 1; radius < 20 && !found; radius++) {
                        for (let dr = -radius; dr <= radius && !found; dr++) {
                          for (let dc = -radius; dc <= radius && !found; dc++) {
                            if (Math.abs(dr) !== radius && Math.abs(dc) !== radius) continue;
                            const tc = col + dc;
                            const tr = row + dr;
                            if (tc >= 0 && tr >= 0 && tc <= maxCol && tr <= maxRow && !occupiedCells.has(`${tc},${tr}`)) {
                              col = tc;
                              row = tr;
                              cellKey = `${tc},${tr}`;
                              found = true;
                            }
                          }
                        }
                      }
                    }
                    occupiedCells.add(cellKey);
                    finalX = col * CELL_WIDTH + X_OFFSET;
                    finalY = row * CELL_HEIGHT + Y_OFFSET;
                  } else {
                    // Final safety clamp for free drag
                    finalX = Math.max(0, Math.min(maxX, finalX));
                    finalY = Math.max(0, Math.min(maxY, finalY));
                  }
                  
                  newPositions[itemId] = { x: finalX, y: finalY };
                });
                
                return newPositions;
              });
              
              setDragDelta({ x: 0, y: 0 });
              setTimeout(() => {
                setDraggingId(null);
                setWasDragged(false);
              }, 50);
            }}
            className={`pointer-events-auto transition-opacity duration-100 ${hideIcons ? "opacity-0" : "opacity-100"}`}
            style={{
              zIndex: isSelected ? 10 : 1,
              transition: isBeingDragged ? 'none' : 'transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
            }}
          >
            <div
              className={`w-[76px] flex flex-col items-center justify-start p-1.5 rounded-[4px] cursor-pointer transition-colors border border-transparent select-none ${
                isSelected ? "bg-white/20 border-white/30 dark:bg-white/10 dark:border-white/20" : "hover:bg-white/10 hover:border-white/20 dark:hover:bg-white/5 dark:hover:border-white/10"
              }`}
              onMouseDown={(e) => handleIconMouseDown(e, app.id)}
              onMouseUp={(e) => handleIconMouseUp(e, app.id)}
              onDoubleClick={(e) => handleIconDoubleClick(e, app.id, app.link)}
            >
              <div className="w-10 h-10 mb-1 flex items-center justify-center filter drop-shadow-md pointer-events-none">
                {app.iconComponent ? (
                  <div className="w-full h-full flex items-center justify-center text-slate-700 dark:text-slate-200 pointer-events-none select-none">
                    {app.iconComponent}
                  </div>
                ) : (
                  <img src={app.img} alt={app.title} className="w-full h-full object-contain pointer-events-none select-none" draggable={false} />
                )}
              </div>
              <span 
                className="text-xs text-white text-center font-medium drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] leading-[1.2] line-clamp-2 select-none pointer-events-none"
                style={{ textShadow: "0 1px 2px rgba(0,0,0,0.8)" }}
              >
                {app.title}
              </span>
            </div>
          </Rnd>
        );
      })}
      {renderSelectionBox()}
    </div>
  );
}
