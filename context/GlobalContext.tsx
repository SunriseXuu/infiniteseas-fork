"use client";

import { createContext, useState, useContext } from "react";
import { useCurrentAccount } from "@mysten/dapp-kit";

import {
  getCurrentPlayerId,
  getPlayerSkillProcesses,
  suiPlayerInfo,
  getPlayerRosters,
  suiPlayerSkillProcesses,
  suiPlayerRosters,
} from "@/actions/player.action";
import { suixEnergyCoins } from "@/actions/coin.action";

import { formatSui } from "@/utils/tools";
import { IRoster } from "@/interface";

type GlobalContextType = {
  txLock: boolean;
  toggleTxLock: () => void;
  currentPlayerId: string;
  currentPlayerInfo?: any;
  skillProcesses: any[];
  playerRosters: IRoster[];
  refetchPlayer: (playerAddr?: string, newPlayerId?: string) => Promise<void>;
  refetchPlayerAfterIslandClaimed: (skillProcessIds: string[], rosterIds: string[]) => Promise<void>;
  energyObjectIds: string[];
  energyBalance: number;
  refetchEnergy: (playerAddr?: string) => Promise<void>;
};

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

export function useGlobalContext(): GlobalContextType {
  const context = useContext(GlobalContext);
  if (!context) throw new Error("useGlobalContext must be used within a GlobalContextProvider");

  return context;
}

export default function GlobalContextProvider({ children }: { children: React.ReactNode }) {
  // Allow users to send transactions serially only.
  const [txLock, setTxLock] = useState<boolean>(false);

  const [currentPlayerId, setCurrentPlayerId] = useState<string>("");
  const [currentPlayerInfo, setCurrentPlayerInfo] = useState<any>();
  const [skillProcesses, setSkillProcesses] = useState<any[]>([]);
  const [playerRosters, setPlayerRosters] = useState<any[]>([]);

  const [energyObjectIds, setEnergyObjectIds] = useState<string[]>([]);
  const [energyBalance, setEnergyBalance] = useState<number>(0);

  const currentAccount = useCurrentAccount();

  function toggleTxLock() {
    setTxLock((prev) => !prev);
  }

  async function refetchPlayer(playerAddr?: string, newPlayerId?: string) {
    let address = "";

    if (playerAddr) address = playerAddr;
    else if (currentAccount) address = currentAccount.address;
    else return;

    let playerId = newPlayerId;
    if (!playerId) playerId = await getCurrentPlayerId({ owner: address });
    if (!playerId) return;

    const playerInfo = await suiPlayerInfo({ playerId });
    const processes = await getPlayerSkillProcesses({ playerId });
    const rosters = await getPlayerRosters({ playerId });

    setCurrentPlayerId(playerId);
    setCurrentPlayerInfo(playerInfo);
    setSkillProcesses(processes);
    setPlayerRosters(rosters);
  }

  async function refetchPlayerAfterIslandClaimed(skillProcessIds: string[], rosterIds: string[]) {
    if (!currentAccount) return;

    const playerId = await getCurrentPlayerId({ owner: currentAccount.address });
    const playerInfo = await suiPlayerInfo({ playerId });
    const processes = await suiPlayerSkillProcesses({ skillProcessIds });
    const rosters = await suiPlayerRosters({ rosterIds });

    setCurrentPlayerId(playerId);
    setCurrentPlayerInfo(playerInfo);
    setSkillProcesses(processes);
    setPlayerRosters(rosters);
  }

  async function refetchEnergy(playerAddr?: string) {
    let address = "";

    if (playerAddr) address = playerAddr;
    else if (currentAccount) address = currentAccount.address;
    else return;

    const energyCoins = await suixEnergyCoins({ owner: address });
    if (energyCoins.length === 0) return;

    setEnergyObjectIds(energyCoins.map((coin) => coin.coinObjectId));

    let totalBalance = 0;
    energyCoins.forEach((coin) => (totalBalance += Number(coin.balance)));
    setEnergyBalance(formatSui(totalBalance.toString()));
  }

  return (
    <GlobalContext.Provider
      value={{
        txLock,
        toggleTxLock,
        currentPlayerId,
        currentPlayerInfo,
        skillProcesses,
        playerRosters,
        refetchPlayer,
        refetchPlayerAfterIslandClaimed,
        energyBalance,
        energyObjectIds,
        refetchEnergy,
      }}
    >
      {children}
    </GlobalContext.Provider>
  );
}
