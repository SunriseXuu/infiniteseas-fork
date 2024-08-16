"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

import { PhaserGame } from "@/game/PhaserGame";
import { MainGame } from "@/game/scenes/MainGame";
import { EventBus } from "@/game/EventBus";

import { between, getLocalCoordinate } from "@/game/utils/math";
import {
  GameEventType,
  ISLAND_HEIGHT,
  ISLAND_WIDTH,
  // SHIP_VISIBILITY_ZONE,
} from "@/game/constant";
import { IRoster } from "@/interface";

import { calculateTimeLeftInSec } from "@/utils/tools";
import SuiClientService from "@/utils/sui.client";
import { MAIN_PACKAGE_ID, ROSTER_STATUS } from "@/constant";
import { PaginatedEvents } from "@mysten/sui/dist/cjs/client";
import { useGlobalContext } from "@/context/GlobalContext";
import { useGameContext } from "@/context/GameContext";
import { suiRosterInfo } from "@/actions/ship.action";
import Ship from "@/game/components/Ship";

export const SHIPS = {
  BIG_SHIP: "big-boat-ship",
  MEDIUM_SHIP: "medium-boat-ship",
  SMALL_SHIP: "small-boat-ship",
} as const;

export default function Game({
  islandsInfo,
  rosters,
  getIslandClicked,
  updateSailing,
}: {
  islandsInfo: {
    occupiedBy: string;
    coordinates: { x: number; y: number };
  }[];
  rosters: IRoster[];
  getIslandClicked: (x: number, y: number) => void;
  updateSailing: () => void;
}) {
  const prevRosterRef = useRef(new Set());
  const prevIslandRef = useRef(new Set());
  const [hasMapLoaded, setHasMapLoaded] = useState<boolean>(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(true);
  const [isFullscreenMode, setIsFullscreenMode] = useState<boolean>(false);
  const { currentPlayerId } = useGlobalContext();
  const { gameRef } = useGameContext();

  // const onSceneActive = async (scene: Phaser.Scene) => {
  //   if (scene.scene.key === "MainGame") {

  //   }
  // };

  const makeShipSail = (
    id_: string,
    environmentOwned: boolean,
    durationLeft: string,
    targetCoordinates: { x: number; y: number },
    setSailAt: string,
    shipOriginPosition: { x: number; y: number }
  ) => {
    const shipDestinationPosition = getLocalCoordinate(targetCoordinates.x, targetCoordinates.y);
    const timeLeftToSail = calculateTimeLeftInSec(setSailAt, durationLeft);

    if (timeLeftToSail) {
      if(id_ === '0x390dd5b8377589b65c7733b8e8bc0f7fc0720e23118c1dec05d39f93233dddc8') console.log('not ok')
      EventBus.emit(
        GameEventType.SailShip,
        id_,
        environmentOwned ? SHIPS.SMALL_SHIP : SHIPS.BIG_SHIP,
        environmentOwned,
        {
          x: Math.round(shipOriginPosition.x),
          y: Math.round(shipOriginPosition.y),
        },
        {
          x: shipDestinationPosition.x,
          y: shipDestinationPosition.y,
          totalDuration: Number(durationLeft),
          durationLeft: timeLeftToSail,
        }
      );
    } else {
      if(id_ === '0x390dd5b8377589b65c7733b8e8bc0f7fc0720e23118c1dec05d39f93233dddc8') console.log('ok')
      EventBus.emit(
        GameEventType.SailShip,
        id_,
        environmentOwned ? SHIPS.SMALL_SHIP : SHIPS.BIG_SHIP,
        environmentOwned,
        {
          x: Math.round(shipDestinationPosition.x),
          y: Math.round(shipDestinationPosition.y),
        }
      );
    }
  };

  const shouldRender = (roster: IRoster) =>
    // roster.status !== ROSTER_STATUS.BATTLING &&
    roster.status !== ROSTER_STATUS.DESTROYED && roster.shipsCount > 0 && roster.sequenceNumber !== 0;

  // useEffect(() => {
  //   if(!gameRef?.scene) return;
  //   //Render the islands
  //   islandsInfo.map(({ occupiedBy, coordinates }) => {
  //     const { x, y } = getLocalCoordinate(coordinates.x, coordinates.y);
  //     (gameRef?.scene as MainGame).createIsland(x, y, ISLAND_WIDTH, ISLAND_HEIGHT, !occupiedBy, () =>
  //       getIslandClicked(coordinates.x, coordinates.y)
  //     );
  //   });
  //   setHasMapLoaded(true);
  // }, [gameRef?.scene, getIslandClicked, islandsInfo])
  useEffect(() => {
    if(!gameRef?.scene) return;
      //Render the islands
      const currentIsland = new Set([...islandsInfo.map((item: any) => JSON.stringify(item))]);
      const changedIsland = [...currentIsland]
        .filter((item) => !prevIslandRef.current.has(item))
        .map((item: any) => JSON.parse(item));

      //update change in cached roster
      prevIslandRef.current = currentIsland;

      changedIsland.map(({ occupiedBy, coordinates }) => {
        console.log('count');
        const { x, y } = getLocalCoordinate(coordinates.x, coordinates.y);
        (gameRef.scene as MainGame).createIsland(x, y, ISLAND_WIDTH, ISLAND_HEIGHT, !occupiedBy, () =>
          getIslandClicked(coordinates.x, coordinates.y)
        );
      });
      setHasMapLoaded(true);
  }, [islandsInfo, gameRef?.scene, getIslandClicked])

  useEffect(() => {
    if (hasMapLoaded) {
      //Render the ships
      //find the change in roster
      const currentRosters = new Set([...rosters.map((item: any) => JSON.stringify(item))]);
      const changedRoster = [...currentRosters]
        .filter((item) => !prevRosterRef.current.has(item))
        .map((item: any) => JSON.parse(item));

      //update change in cached roster
      prevRosterRef.current = currentRosters;

      const { rosterToRender, rosterToHide } = changedRoster.reduce(
        (acc, item) => {
          (shouldRender(item) ? acc.rosterToRender : acc.rosterToHide).push(item as never);
          return acc;
        },
        { rosterToRender: [], rosterToHide: [] }
      );

      console.log({ rosters, rosterToRender, rosterToHide });

      rosterToHide.forEach((roster: IRoster) => {
        const gameRoster = (gameRef?.scene as MainGame).shipsGroup.children.get("id", roster.id_ as any) as Ship;
          if (gameRoster) gameRoster.remove();
      });

      rosterToRender.forEach((roster: IRoster) => {
        const { id_, status, updatedCoordinates, environmentOwned, durationLeft, targetCoordinates, setSailAt } =
          roster;
        const shipOriginPosition = getLocalCoordinate(updatedCoordinates.x, updatedCoordinates.y);
        if (targetCoordinates) {
          makeShipSail(id_, environmentOwned, durationLeft, targetCoordinates.fields, setSailAt, shipOriginPosition);
        } else {
      if(id_ === '0x390dd5b8377589b65c7733b8e8bc0f7fc0720e23118c1dec05d39f93233dddc8') console.log('not ok')
          EventBus.emit(
            GameEventType.SailShip,
            id_,
            environmentOwned ? SHIPS.SMALL_SHIP : SHIPS.BIG_SHIP,
            environmentOwned,
            {
              x: Math.round(shipOriginPosition.x),
              y: Math.round(shipOriginPosition.y),
            }
          );
        }
        if(status === ROSTER_STATUS.BATTLING){
          const gameRoster = (gameRef?.scene as MainGame).getShip(id_);
          if(gameRoster) (gameRef?.scene as MainGame).createExplosionEffect(gameRoster.x, gameRoster.y, id_);
        } 
        else if((gameRef?.scene as MainGame).explosionMapping.get(id_)){
          (gameRef?.scene as MainGame).explosionMapping.get(id_)?.destroy();
          (gameRef?.scene as MainGame).explosionMapping.delete(id_);
        }
      });
    }
  }, [hasMapLoaded, rosters, gameRef?.scene]);

  useEffect(() => {
    if (hasMapLoaded) {
      EventBus.on(GameEventType.AudioClickResponse, (isAudioPlaying: boolean) => setIsAudioPlaying(isAudioPlaying));
      EventBus.on(GameEventType.FullScreenClickResponse, (isFullScreen: boolean) => setIsFullscreenMode(isFullScreen));
      //Make query to chain for new sailing and batteling events
      // const SuiClient = new SuiClientService();
      // setInterval(
      //   () =>
      //     SuiClient.fetchEvents(`${MAIN_PACKAGE_ID}::roster::RosterSetSail`, async (sailEvent: PaginatedEvents) => {
      //       if (sailEvent.data.length === 0) return;
      //       const sailData: { id: string } = sailEvent.data[0].parsedJson as any;

      //       const rosterUpdateData = await suiRosterInfo({ rosterId: sailData.id });
      //       const rosterIndex = rosters.findIndex((item) => item.id_ === sailData.id);
      //       if (rosterIndex !== -1) rosters[rosterIndex] = rosterUpdateData;
      //       else rosters.push(rosterUpdateData);
      //     }),
      //   3000
      // );
      // setInterval(
      //   () =>
      //     SuiClient.fetchEvents(`${MAIN_PACKAGE_ID}::roster::RosterShipTransferred`, async (rosterEvent: PaginatedEvents) => {
      //       if (rosterEvent.data.length === 0) return;
      //       const rosterData: { id: string } = rosterEvent.data[0].parsedJson as any;

      //       const rosterUpdateData = await suiRosterInfo({ rosterId: rosterData.id });
      //       const rosterIndex = rosters.findIndex((item) => item.id_ === rosterData.id);
      //       if (rosterIndex !== -1) rosters[rosterIndex] = rosterUpdateData;
      //       else rosters.push(rosterUpdateData);
      //     }),
      //   3000
      // );
    }
  }, [hasMapLoaded]);

  useEffect(() => {
    if (!gameRef?.scene) return;
    (gameRef.scene as MainGame).game.events.on(Phaser.Core.Events.FOCUS, updateSailing);
    (gameRef.scene as MainGame).game.events.on(Phaser.Core.Events.VISIBLE, updateSailing);
  }, [gameRef?.scene, updateSailing]);

  return (
    <>
      {currentPlayerId && <PhaserGame />}
      <div className="fixed bottom-6 left-6 flex flex-col gap-3 z-40">
        <Image
          className="cursor-pointer"
          id="audio-play"
          src={isAudioPlaying ? "/frontend/button/play.png" : "/frontend/button/mute.png"}
          alt="points-button"
          width={50}
          height={50}
          onClick={() => EventBus.emit(GameEventType.AudioClick)}
          priority
        />
        <Image
          className="cursor-pointer"
          id="fullscreen-max"
          src={isFullscreenMode ? "/frontend/button/exit-fullscreen.png" : "/frontend/button/go-fullscreen.png"}
          alt="points-button"
          width={50}
          height={50}
          onClick={() => EventBus.emit(GameEventType.FullScreenClick)}
          priority
        />
      </div>
    </>
  );
}
