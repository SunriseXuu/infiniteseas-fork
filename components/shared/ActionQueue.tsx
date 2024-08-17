"use client";

import { useEffect, useState } from "react";

import HarvestProductForm from "@/components/form/HarvestProductForm";
import Countdown from "@/components/ui/Countdown";

import { useGlobalContext } from "@/context/GlobalContext";
import { calculateTimeLeftInSec } from "@/utils/tools";
import { ROSTER_STATUS } from "@/constant";
import { IRoster } from "@/interface";

export default function ActionQueue() {
  const { skillProcesses, playerRosters } = useGlobalContext();

  const [productQueue, setProductQueue] = useState<any[]>([]);
  const [sailingQueue, setSailingQueue] = useState<any[]>([]);

  // Skill processes watcher for products countdown
  useEffect(() => {
    const queue = skillProcesses.map((process) => {
      let action,
        resource = "";

      if (process.skillType === 0) {
        action = "Planting";
        resource = "Cotton Seeds";
      } else if (process.skillType === 1) {
        action = "Cutting";
        resource = "Normal Trees";
      } else if (process.skillType === 3) {
        action = "Mining";
        resource = "Copper Ore";
      } else if (process.skillType === 6) {
        action = "Crafting";
        resource = "Small Ships";
      }

      const timeLeft = calculateTimeLeftInSec(process.startedAt, process.creationTime);

      return {
        ...process,
        batchSize: process.completed ? 0 : process.batchSize,
        timeLeft,
        action,
        resource,
      };
    });

    setProductQueue(queue.reverse());
  }, [skillProcesses]);

  // Rosters watcher for sailing countdown
  useEffect(() => {
    async function rosterWatcher() {
      const queue = await Promise.all(
        playerRosters.map(async (roster: IRoster, index) => {
          const action = "Sailing";
          const resource = `Roster ${index}`;

          const timeLeft = calculateTimeLeftInSec(roster.setSailAt, roster.durationLeft);

          return {
            ...roster,
            timeLeft,
            action,
            resource,
          };
        })
      );

      // Index 0 is the unassigned roster that we don't render
      // And we render those rosters are sailing currently
      const queueToRender = queue
        .slice(1)
        .filter(
          ({ status, timeLeft }) => status === ROSTER_STATUS.SAILING || (timeLeft && status === ROSTER_STATUS.BATTLING)
        );
      setSailingQueue(queueToRender);
    }

    rosterWatcher();
  }, [playerRosters]);

  return (
    <>
      {productQueue.length > 0 && (
        <div className="fixed top-1/2 left-2 -translate-y-1/2 w-[236px] flex flex-col items-center gap-4 bg-center bg-no-repeat bg-frame-lg bg-[length:100%_100%] px-4 py-6 z-30">
          <h1 className="text-xl text-white font-bold">Action Queue</h1>

          {productQueue.map((data) => (
            <div key={data.id_} className="w-full flex justify-between items-center text-sm">
              <span className="text-zinc-400 line-clamp-1">{data.action}</span>
              <span className="text-white">{data.batchSize}</span>
              <span className="text-zinc-400 line-clamp-1">{data.resource}</span>

              <HarvestProductForm
                processId={data.id_}
                skillType={data.skillType}
                processCompleted={data.completed}
                initialCount={data.timeLeft}
                startedAt={data.startedAt}
              />
            </div>
          ))}

          {sailingQueue.map((data) => (
            <div key={data.id_} className="w-full flex justify-between items-center text-sm">
              <span className="text-zinc-400 line-clamp-1">Sailing</span>
              <span className="text-white line-clamp-1">{data.resource}</span>
              <div className="flex items-center gap-1">
                <Countdown initialCount={data.timeLeft} startedAt={data.setSailAt} />
                <span className="text-zinc-400 line-clamp-1">Left</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
