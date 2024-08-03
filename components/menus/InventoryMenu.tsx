"use client";

import Image from "next/image";

export default function InventoryMenu({
  copperLeft,
  logLeft,
  cottonLeft,
}: {
  copperLeft: number;
  logLeft: number;
  cottonLeft: number;
}) {
  const spaces = [
    { id: 0, count: copperLeft, iconUrl: "/frontend/resource/copper.png" },
    { id: 1, count: logLeft, iconUrl: "/frontend/resource/tree.png" },
    { id: 2, count: cottonLeft, iconUrl: "/frontend/resource/cotton.png" },
    { id: 3, count: 0, iconUrl: "" },
    { id: 4, count: 0, iconUrl: "" },
    { id: 5, count: 0, iconUrl: "" },
    { id: 6, count: 0, iconUrl: "" },
    { id: 7, count: 0, iconUrl: "" },
    { id: 8, count: 0, iconUrl: "" },
    { id: 9, count: 0, iconUrl: "" },
    { id: 10, count: 0, iconUrl: "" },
    { id: 11, count: 0, iconUrl: "" },
    { id: 12, count: 0, iconUrl: "" },
    { id: 13, count: 0, iconUrl: "" },
    { id: 14, count: 0, iconUrl: "" },
    { id: 15, count: 0, iconUrl: "" },
    { id: 16, count: 0, iconUrl: "" },
    { id: 17, count: 0, iconUrl: "" },
    { id: 18, count: 0, iconUrl: "" },
    { id: 19, count: 0, iconUrl: "" },
  ];

  return (
    <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2/5 z-40 flex flex-col bg-center bg-no-repeat bg-paper-row bg-[length:100%_100%] text-white flex-1 grid grid-cols-5 gap-3 p-8">
      {spaces.map((space) => (
        <div
          key={space.id}
          className="w-full aspect-[1] relative flex justify-center items-center border-2 border-transparent bg-center bg-no-repeat bg-frame-sm bg-[length:100%_100%] cursor-pointer"
        >
          {space.iconUrl && (
            <Image className="w-1/2" src={space.iconUrl} alt="resource-icon" width={100} height={100} priority />
          )}
          <span className="absolute bottom-1 right-2">{space.count}</span>
        </div>
      ))}
    </div>
  );
}
