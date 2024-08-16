"use client";

import Image from "next/image";

import { PLAY_BUTTON_CLICK_SOUND } from "@/utils/audio";

export default function ActionButtons({ handleActionClick }: { handleActionClick: (flag: string) => void }) {
  const buttonData = [
    { id: 0, flag: "inventory", count: "", iconUrl: "/frontend/product/Inventory.png" },
    { id: 1, flag: "ore", count: "", iconUrl: "/frontend/product/mine.png" },
    { id: 2, flag: "wood", count: "", iconUrl: "/frontend/product/cut.png" },
    { id: 3, flag: "seed", count: "", iconUrl: "/frontend/product/plant.png" },
    { id: 4, flag: "craft", count: "", iconUrl: "/frontend/product/craft.png" },
  ];

  return (
    <div className="fixed bottom-2 left-1/2 -translate-x-1/2 w-3/5 flex justify-center items-center gap-3 z-40">
      {buttonData.map((data) => (
        <div
          key={data.id}
          className="w-[120px] h-[120px] relative cursor-pointer bg-frame-normal bg-center bg-no-repeat bg-contain"
          onClick={() => {
            PLAY_BUTTON_CLICK_SOUND();
            handleActionClick(data.flag)
          }}
        >
          <Image
            className="absolute top-1/2 left-1/2 w-1/2 -translate-x-1/2 -translate-y-1/2"
            src={data.iconUrl}
            alt="btn-pic"
            width={170}
            height={270}
            priority
          />

          {data.count && <p className="absolute bottom-3 right-4 text-sm text-white">{data.count}</p>}
        </div>
      ))}
    </div>
  );
}
