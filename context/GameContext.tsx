"use client";

import { IRefPhaserGame } from "@/game/PhaserGame";
import { createContext, useState, useContext } from "react";

interface ICoordinate {
  x: number;
  y: number;
  distance: number;
  nearbyShipId: string;
}

export interface ICollidedRoaster {
  initiatorRosterId: string;
  responderRosterId: string;
}

type GameContextType = {
  sailDestinationCoordinate: ICoordinate | null;
  setSailDestinationCoordinate: React.Dispatch<React.SetStateAction<ICoordinate | null>>;
  collidedRosters: ICollidedRoaster | null;
  setCollidedRosters: React.Dispatch<React.SetStateAction<ICollidedRoaster | null>>;
  gameRef: IRefPhaserGame | null;
  setGameRef: React.Dispatch<React.SetStateAction<IRefPhaserGame | null>>;
};

const GameContext = createContext<GameContextType | undefined>(undefined);

export function useGameContext(): GameContextType {
  const context = useContext(GameContext);
  if (!context) throw new Error("useGameContext must be used within a GameContextProvider");

  return context;
}

export default function GameContextProvider({ children }: { children: React.ReactNode }) {
  const [sailDestinationCoordinate, setSailDestinationCoordinate] = useState<ICoordinate | null>(null);
  const [collidedRosters, setCollidedRosters] = useState<ICollidedRoaster | null>(null);
  const [gameRef, setGameRef] = useState<IRefPhaserGame | null>(null);

  return (
    <GameContext.Provider
      value={{
        sailDestinationCoordinate,
        setSailDestinationCoordinate,
        collidedRosters,
        setCollidedRosters,
        gameRef,
        setGameRef,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}
