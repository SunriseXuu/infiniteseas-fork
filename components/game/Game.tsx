"use client";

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
import { useGameContext } from "@/context/GameContext";

export const SHIPS = {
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
  const [hasMapLoaded, setHasMapLoaded] = useState<boolean>(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(true);
  const [isFullscreenMode, setIsFullscreenMode] = useState<boolean>(false);
  const { playerRosters, currentPlayerId } = useGlobalContext();
  const { gameRef } = useGameContext();

  const onSceneActive = async (scene: Phaser.Scene) => {
    if (scene.scene.key === "MainGame") {
      //Render the islands
      islandsInfo.map(({ occupiedBy, coordinates }) => {
        const { x, y } = getLocalCoordinate(coordinates.x, coordinates.y);
        (scene as MainGame).createIsland(x, y, ISLAND_WIDTH, ISLAND_HEIGHT, !occupiedBy, () =>
          getIslandClicked(coordinates.x, coordinates.y)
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
    const shipDestinationPosition = getLocalCoordinate(targetCoordinates.x, targetCoordinates.y);
    const timeLeftToSail = calculateTimeLeftInSec(coordinatesUpdatedAt, durationLeft);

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
  const shouldRender = (roster: IRoster) =>
    (roster.status !== ROSTER_STATUS.BATTLING || roster.status !== ROSTER_STATUS.DESTROYED) &&
    roster.shipsCount > 0 &&
    roster.sequenceNumber !== 0;

  useEffect(() => {
    if (hasMapLoaded) {
      //Render the ships
      playerRosters.forEach((playerRoster) => {
        const playerRosterIndex = rosters.findIndex((item) => item.id_ === playerRoster.id_);
        if (playerRosterIndex !== -1) rosters[playerRosterIndex] = playerRoster;
        else rosters.push(playerRoster);
      });

      const { rosterToRender, rosterToHide } = rosters.reduce(
        (acc, item) => {
          (shouldRender(item) ? acc.rosterToRender : acc.rosterToHide).push(item as never);
          return acc;
        },
        { rosterToRender: [], rosterToHide: [] }
      );

      console.log({rosterToRender, rosterToHide});
      // (gameRef?.scene as MainGame).shipsGroup.getChildren().forEach((gameRoster: any) => gameRoster?.destroy())

      rosterToHide.forEach((roster: IRoster) => {
        (gameRef?.scene as MainGame).shipsGroup.getChildren().forEach((gameRoster: any) => {
          if (gameRoster.id === roster.id_) gameRoster?.destroy();
        });
      });

      rosterToRender.forEach((roster: IRoster) => {
        const { id_, updatedCoordinates, environmentOwned, durationLeft, targetCoordinates, coordinatesUpdatedAt } =
          roster;
        const shipOriginPosition = getLocalCoordinate(updatedCoordinates.x, updatedCoordinates.y);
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
  }, [hasMapLoaded, rosters, playerRosters]);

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
      //       const sailData: {
      //         energy_cost: string;
      //         id: string;
      //         roster_id: {
      //           player_id: string;
      //           sequence_number: 1;
      //         };
      //         sail_duration: string;
      //         set_sail_at: string;
      //         target_coordinates: {
      //           x: number;
      //           y: number;
      //         };
      //         updated_coordinates: {
      //           x: number;
      //           y: number;
      //         };
      //       } = sailEvent.data[0].parsedJson as any;
      //       const shipOriginPosition = getLocalCoordinate(
      //         sailData.updated_coordinates.x,
      //         sailData.updated_coordinates.y
      //       );
      //       makeShipSail(
      //         sailData.id,
      //         false,
      //         sailData.sail_duration,
      //         sailData.target_coordinates,
      //         sailData.set_sail_at,
      //         shipOriginPosition
      //       );
      //     }),
      //   1000
      // );
    }
  }, [hasMapLoaded]);

  return (
    <>
      {currentPlayerId && <PhaserGame onSceneActive={onSceneActive} />}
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
