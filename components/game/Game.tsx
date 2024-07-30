"use client";

import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from "react";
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

const SHIPS = {
  BIG_SHIP: "big-boat-ship",
  MEDIUM_SHIP: "medium-boat-ship",
  SMALL_SHIP: "small-boat-ship",
} as const;

export default function Game({
  islandsInfo,
  rosters,
  currentRosterIds,
  getIslandClicked,
}: {
  islandsInfo: {
    occupiedBy: string;
    coordinates: { x: number; y: number };
  }[];
  rosters: IRoster[];
  currentRosterIds: string[];
  getIslandClicked: (x: number, y: number) => void;
}) {
  const router = useRouter()
  const [hasMapLoaded, setHasMapLoaded] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(true);
  const [isFullscreenMode, setIsFullscreenMode] = useState(false);
  const { playerRosters, currentPlayerId } = useGlobalContext();
  const filterdPlayerRoster = useMemo(() => {
    if (playerRosters.length > 0)
      return playerRosters.filter(
        ({ shipsCount, sequenceNumber }) =>
          shipsCount > 0 && sequenceNumber !== 0
      );
    else return [];
  }, [playerRosters]);

  const onSceneActive = async (scene: Phaser.Scene) => {
    if (scene.scene.key === "MainGame") {
      //Render the islands
      islandsInfo.map(({ coordinates }) => {
        const { x, y } = getLocalCoordinate(coordinates.x, coordinates.y);
        (scene as MainGame).createIsland(
          x,
          y,
          ISLAND_WIDTH,
          ISLAND_HEIGHT,
          () => getIslandClicked(coordinates.x, coordinates.y)
        );
      });
      setHasMapLoaded(true);
    }
  };

  const makeShipSail = (
    id_: string,
    environmentOwned: boolean,
    durationLeft: string,
    targetCoordinates: { x: number; y: number },
    coordinatesUpdatedAt: string,
    shipOriginPosition: { x: number; y: number }
  ) => {
    const shipDestinationPosition = getLocalCoordinate(
      targetCoordinates.x,
      targetCoordinates.y
    );
    const timeLeftToSail = calculateTimeLeftInSec(
      coordinatesUpdatedAt,
      durationLeft
    );
    console.log(
      `sailing data for ${id_}: `,
      Number(durationLeft),
      timeLeftToSail
    );

    if (timeLeftToSail) {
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

  //Load game when player is logged in
  // useEffect(() => {
  //   EventBus.emit(GameEventType.LoadMainGame);
  // }, [isPlayerConnected]);

  useEffect(() => {
    if (hasMapLoaded) {
      //Render the ships
      const stringRosters = Array.from(
        new Set([
          ...rosters.map((item: any) => JSON.stringify(item)),
          ...filterdPlayerRoster.map((item: any) => JSON.stringify(item)),
        ])
      );
      const rosterToRender = stringRosters.map((item: any) => JSON.parse(item));

      rosterToRender
        .filter(
          ({ status }) =>
            status !== ROSTER_STATUS.BATTLING ||
            status !== ROSTER_STATUS.DESTROYED
        )
        .forEach((roster) => {
          const {
            id_,
            updatedCoordinates,
            environmentOwned,
            durationLeft,
            targetCoordinates,
            coordinatesUpdatedAt,
          } = roster;
          const shipOriginPosition = getLocalCoordinate(
            updatedCoordinates.x,
            updatedCoordinates.y
          );
          // for (let i = 0; i < currentRosterIds.length; i++) {
          //   const rosterCoordinate = rosters.find(
          //     ({ id_ }) => id_ === currentRosterIds[i]
          //   );
          //   if (!rosterCoordinate?.updatedCoordinates) return;
          //   if (
          //     !between(
          //       updatedCoordinates.x,
          //       rosterCoordinate.updatedCoordinates.x - SHIP_VISIBILITY_ZONE,
          //       rosterCoordinate.updatedCoordinates.x + SHIP_VISIBILITY_ZONE
          //     ) ||
          //     !between(
          //       updatedCoordinates.y,
          //       rosterCoordinate.updatedCoordinates.y - SHIP_VISIBILITY_ZONE,
          //       rosterCoordinate.updatedCoordinates.y + SHIP_VISIBILITY_ZONE
          //     )
          //   )
          //     return;
          // }
          if (targetCoordinates) {
            makeShipSail(
              id_,
              environmentOwned,
              durationLeft,
              targetCoordinates.fields,
              coordinatesUpdatedAt,
              shipOriginPosition
            );
          } else {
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
        });
    }
  }, [hasMapLoaded, filterdPlayerRoster]);
  console.log(isAudioPlaying, isFullscreenMode);
  
  useEffect(() => {
    if (hasMapLoaded) {
      EventBus.on(GameEventType.AudioClickResponse, (isAudioPlaying: boolean) => setIsAudioPlaying(isAudioPlaying));
      EventBus.on(GameEventType.FullScreenClickResponse, (isFullScreen: boolean) => setIsFullscreenMode(isFullScreen));
      //Make query to chain for new sailing and batteling events
      const SuiClient = new SuiClientService();
      setInterval(
        () =>
          SuiClient.fetchEvents(
            `${MAIN_PACKAGE_ID}::roster::RosterSetSail`,
            async (sailEvent: PaginatedEvents) => {
              if (sailEvent.data.length === 0) return;
              const sailData: {
                energy_cost: string;
                id: string;
                roster_id: {
                  player_id: string;
                  sequence_number: 1;
                };
                sail_duration: string;
                set_sail_at: string;
                target_coordinates: {
                  x: number;
                  y: number;
                };
                updated_coordinates: {
                  x: number;
                  y: number;
                };
              } = sailEvent.data[0].parsedJson as any;
              const shipOriginPosition = getLocalCoordinate(
                sailData.updated_coordinates.x,
                sailData.updated_coordinates.y
              );
              makeShipSail(
                sailData.id,
                false,
                sailData.sail_duration,
                sailData.target_coordinates,
                sailData.set_sail_at,
                shipOriginPosition
              );
            }
          ),
        1000
      );
    }
  }, [hasMapLoaded]);

  if(!currentPlayerId) {
    router.replace('/')
  }

  return (
    <>
    <PhaserGame onSceneActive={onSceneActive} />
    <div className="fixed bottom-6 left-6 flex flex-col gap-3 z-40">
    <Image
          className="cursor-pointer"
          id='audio-play'
          src="/frontend/home/points.png"
          alt="points-button"
          width={50}
          height={50}
          onClick={() => EventBus.emit(GameEventType.AudioClick)}
          priority
        />
    <Image
          className="cursor-pointer"
          id='fullscreen-max'
          src="/frontend/home/daily-quest.png"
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
