"use client";

import { createContext, useState, useContext } from "react";

interface ICordinate {
  x: number;
  y: number;
}

type GameContextType = {
  sailDestinationCoordinate: ICordinate | null;
  setSailDestinationCoordinate: React.Dispatch<React.SetStateAction<ICordinate | null>>
};

const GameContext = createContext<GameContextType | undefined>(undefined);

export function useGameContext(): GameContextType {
  const context = useContext(GameContext);
  if (!context)
    throw new Error("useGameContext must be used within a GameContextProvider");

  return context;
}

export default function GameContextProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sailDestinationCoordinate, setSailDestinationCoordinate] =useState<ICordinate | null>(null);

  return (
    <GameContext.Provider
      value={{
        sailDestinationCoordinate,
        setSailDestinationCoordinate
      }}
    >
      {children}
    </GameContext.Provider>
  );
}
