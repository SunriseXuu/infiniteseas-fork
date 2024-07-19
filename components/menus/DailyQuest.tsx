"use client";

import Image from "next/image";

export default function DailyQuestMenu({ handleCloseMenu }: { handleCloseMenu: () => void }) {
  const quests = [
    { id: 0, checked: true, content: "Craft 4 ships", rewards: 5 },
    { id: 1, checked: true, content: "Sail for 600 miles", rewards: 10 },
    { id: 2, checked: false, content: "Combat and win over 3 PvE ship rosters", rewards: 15 },
    { id: 4, checked: false, content: "Combat and win over 1 PvP ship roster", rewards: 20 },
    { id: 4, checked: true, content: "Claim energy token from faucet", rewards: 3 },
  ];

  return (
    <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[666px] z-40 bg-paper-row bg-center bg-no-repeat bg-[length:100%_100%] text-white p-12 gap-6">
      <Image
        className="absolute top-4 right-4 cursor-pointer"
        src="/frontend/icon/x-mark.png"
        alt="x-icon"
        width={36}
        height={36}
        priority
        onClick={handleCloseMenu}
      />

      <div className="w-full h-full bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%]">
        <div className="bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%]">
          <h1 className="text-center text-3xl py-4">Daily Quest</h1>
        </div>

        <div className="flex flex-col items-center overflow-y-auto px-8 pt-8 pb-11 gap-4">
          {quests.map((quest) => (
            <div key={quest.id} className="w-full flex justify-between items-center cursor-pointer">
              <div className="flex items-center gap-2">
                <div className="relative w-8 h-8">
                  {quest.checked && (
                    <Image
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40"
                      src="/frontend/icon/checked.png"
                      alt="checked-icon"
                      width={32}
                      height={32}
                      priority
                    />
                  )}
                  <Image
                    className="w-7 h-7 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                    src="/frontend/icon/checkbox.png"
                    alt="checkbox-icon"
                    width={28}
                    height={28}
                    priority
                  />
                </div>

                <p className="text-xl">{quest.content}</p>
              </div>

              <p className="text-xl">+{quest.rewards} points</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
