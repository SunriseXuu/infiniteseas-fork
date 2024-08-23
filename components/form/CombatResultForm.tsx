"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Transaction } from "@mysten/sui/transactions";
import { useCurrentAccount, useSignAndExecuteTransaction, useSuiClientMutation } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import TxToast from "@/components/shared/TxToast";
import AppLoading from "@/components/ui/AppLoading";

import { getCombatShipBasedLoots, suiCombatInfo } from "@/actions/combat.action";
import { suiRosterInfo, suiShipInfo } from "@/actions/ship.action";
import { deleteCache, getCache, publishData } from "@/actions/redis.action";
import { waitForReceipt } from "@/actions/system.action";

import { client } from "@/utils/sui.client";
import { transferErrIntoReadableMsg, formatInventory } from "@/utils/tools";
import { PLAY_LOSER_SOUND, PLAY_WINNER_SOUND } from "@/utils/audio";

import { useGlobalContext } from "@/context/GlobalContext";
import { ICollidedShip } from "@/interface";
import { EXPERIENCE_TABLE, ITEM_CODE_LIST, MAIN_PACKAGE_ID, ROSTER_STATUS } from "@/constant";

export default function CombatResultForm({
  combatId,
  handleCloseModal,
}: {
  combatId: string;
  handleCloseModal: () => void;
}) {
  const { txLock, playerRosters, toggleTxLock, refetchPlayer } = useGlobalContext();

  const [winnerPlayerId, setWinnerPlayerId] = useState<string>("");
  const [loserPlayerId, setLoserPlayerId] = useState<string>("");
  const [initiatorRosterId, setInitiatorRosterId] = useState<string>("");
  const [responderRosterId, setResponderRosterId] = useState<string>("");
  const [yourShips, setYourShips] = useState<any[]>([]);
  const [enemyShips, setEnemyShips] = useState<ICollidedShip[]>([]);
  const [lootList, setLootList] = useState<any[]>([]);
  const [rewardPoints, setRewardPoints] = useState<number>(0);
  const [combatResultFlag, setCombatResultFlag] = useState<boolean>(false);
  const [pending, setPending] = useState<boolean>(false);

  const currentAccount = useCurrentAccount();
  const { mutateAsync: dryRunTransactionAsync } = useSuiClientMutation("dryRunTransactionBlock");
  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  // Choice 0 means to cancel collect, 1 means to collect
  async function takeLootAction(choice: 0 | 1) {
    if (!currentAccount) return toast.error("Please login first!");
    if (txLock) return toast.error("You are operating too frequently, please wait for your previous tx!");
    toggleTxLock();

    toast.loading("Taking loot, it may take a while...");

    try {
      const tx = new Transaction();

      tx.setSender(currentAccount.address);

      tx.moveCall({
        target: `${MAIN_PACKAGE_ID}::ship_battle_aggregate::take_loot`,
        arguments: [
          tx.object(combatId),
          tx.object(winnerPlayerId),
          tx.object(loserPlayerId),
          tx.object(initiatorRosterId),
          tx.object(responderRosterId),
          tx.object(EXPERIENCE_TABLE),
          tx.object("0x6"),
          tx.pure.u8(choice),
        ],
      });

      await dryRunTransactionAsync({ transactionBlock: await tx.build({ client }) });
      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("Tx sent, please wait for results...");

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        await refetchPlayer();

        if (choice === 1) {
          const cacheInitiatorRoster = await getCache(initiatorRosterId);
          if (cacheInitiatorRoster)
            await publishData("roster", { ...cacheInitiatorRoster, status: ROSTER_STATUS.STOP });
          //P.S: We cannot preassume if the loser's roster is fully destroyed or partially destroyed 
          // and after cleanup, we don't know if we have to show roster in map or not so for now we are dependent on cron job to update it after some time 
          // since the instant fetch from chain might give old data(this is tested and it gives old data).

          // const loserRosterUpdatedDataNewPosition = await suiRosterInfo({ rosterId: responderRosterId });
          // if (loserRosterUpdatedDataNewPosition) await publishData("roster", loserRosterUpdatedDataNewPosition);

          toast.custom(
            <TxToast
              title="Loot taken successfully! You can find them in the last surviving ship of your roster."
              digest={digest}
            />
          );
        }
        else if (choice === 0) {
          const cacheRoster = await getCache(responderRosterId);
          if (cacheRoster) await publishData("roster", { ...cacheRoster, status: ROSTER_STATUS.STOP });
          // const loserRosterUpdatedDataNewPosition = await suiRosterInfo({ rosterId: initiatorRosterId });
          // if (loserRosterUpdatedDataNewPosition) await publishData("roster", loserRosterUpdatedDataNewPosition);

          toast.custom(<TxToast title="You left the loot on the battlefield!" digest={digest} />);
        }
      } else if (error) {
        const readableErrMsg = transferErrIntoReadableMsg(error);
        if (choice === 1) toast.error(`Failed to take loot: ${readableErrMsg}!`);
        else if (choice === 0) toast.error(`Failed to clean up: ${readableErrMsg}!`);
      }
    } catch (error: any) {
      if (error.message === "Rejected from user") toast.error("Rejected from user!");
      else {
        const readableErrMsg = transferErrIntoReadableMsg(error.message);
        if (choice === 1) toast.error(`Failed to take loot: ${readableErrMsg}!`);
        else if (choice === 0) toast.error(`Failed to clean up: ${readableErrMsg}!`);
      }
    }

    handleCloseModal();
    toggleTxLock();
  }

  // Init combat results
  useEffect(() => {
    (async () => {
      setPending(true);

      const { initiator: initiatorRosterId, responder: responderRosterId, winner } = await suiCombatInfo({ combatId });

      const initiator = await suiRosterInfo({ rosterId: initiatorRosterId });
      const responder = await suiRosterInfo({ rosterId: responderRosterId });

      setInitiatorRosterId(initiator.id_);
      setResponderRosterId(responder.id_);

      const initiatorShips: ICollidedShip[] = await Promise.all(
        initiator.shipIds.map(async (shipId: string) => {
          const shipInfo = await suiShipInfo({ shipId });
          const { copper, tree, cotton } = formatInventory(shipInfo.inventory);
          return { shipId: shipInfo.id_, killed: shipInfo.hp === 0 ? true : false, copper, tree, cotton };
        })
      );
      const responderShips: ICollidedShip[] = await Promise.all(
        responder.shipIds.map(async (shipId: string) => {
          const shipInfo = await suiShipInfo({ shipId });
          const { copper, tree, cotton } = formatInventory(shipInfo.inventory);
          return { shipId: shipInfo.id_, killed: shipInfo.hp === 0 ? true : false, copper, tree, cotton };
        })
      );

      const loots = ITEM_CODE_LIST.map((itemId) => {
        let iconUrl = "";
        if (itemId === 301) iconUrl = "/frontend/resource/copper.png";
        else if (itemId === 200) iconUrl = "/frontend/resource/tree.png";
        else if (itemId === 102) iconUrl = "/frontend/resource/cotton.png";

        return { itemId, iconUrl, quantity: 0 };
      });

      // If the current player won as an initiator
      if (playerRosters.some((roster) => roster.id_ === initiator.id_) && winner === 1) {
        PLAY_WINNER_SOUND();
        setWinnerPlayerId(initiator.owner);
        setLoserPlayerId(responder.owner);
        setYourShips(initiatorShips);
        setEnemyShips(responderShips);

        responder.environmentOwned ? setRewardPoints(15) : setRewardPoints(20);
        setCombatResultFlag(true);

        const shipBasedLoots = await getCombatShipBasedLoots({ loserRosterId: responder.id_ });
        loots.forEach((loot) => (loot.quantity += shipBasedLoots[loot.itemId.toString()] || 0));

        responderShips.forEach((ship) => {
          loots[0].quantity += ship.copper || 0;
          loots[1].quantity += ship.tree || 0;
          loots[2].quantity += ship.cotton || 0;
        });

        setLootList(loots);
      }
      // If the current player won as a responder
      else if (playerRosters.some((roster) => roster.id_ === responder.id_) && winner === 0) {
        PLAY_WINNER_SOUND();
        setWinnerPlayerId(responder.owner);
        setLoserPlayerId(initiator.owner);
        setYourShips(responderShips);
        setEnemyShips(initiatorShips);

        initiator.environmentOwned ? setRewardPoints(15) : setRewardPoints(20);
        setCombatResultFlag(true);

        const shipBasedLoots = await getCombatShipBasedLoots({ loserRosterId: initiator.id_ });
        loots.forEach((loot) => (loot.quantity += shipBasedLoots[loot.itemId.toString()] || 0));

        initiatorShips.forEach((ship) => {
          loots[0].quantity += ship.copper || 0;
          loots[1].quantity += ship.tree || 0;
          loots[2].quantity += ship.cotton || 0;
        });

        setLootList(loots);
      }
      // If the current player was defeated as an initiator
      else if (playerRosters.some((roster) => roster.id_ === initiator.id_) && winner === 0) {
        PLAY_LOSER_SOUND();
        setWinnerPlayerId(responder.owner);
        setLoserPlayerId(initiator.owner);
        setYourShips(initiatorShips);
        setEnemyShips(responderShips);
      }
      // If the current player was defeated as a responder
      else if (playerRosters.some((roster) => roster.id_ === responder.id_) && winner === 1) {
        PLAY_LOSER_SOUND();
        setWinnerPlayerId(initiator.owner);
        setLoserPlayerId(responder.owner);
        setYourShips(responderShips);
        setEnemyShips(initiatorShips);
      }

      setPending(false);
    })();
  }, [combatId, playerRosters]);

  return (
    <div className="w-1/2 fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center text-white gap-4 z-40">
      {!pending ? (
        <>
          {/* Only victory to show this section */}
          {combatResultFlag && (
            <div className="w-full flex items-center gap-6">
              <div className="flex-1 bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%]">
                <h2 className="text-center text-2xl py-1">Your roster</h2>

                <div className="flex items-center">
                  {yourShips.map((ship) => (
                    <div
                      key={ship.shipId}
                      className="relative flex-1 aspect-[1] flex justify-center items-center bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
                    >
                      {ship.killed && <div className="w-full h-full absolute top-0 left-0 bg-red-600/50" />}
                      <Image
                        className="w-1/2"
                        src="/frontend/resource/ship-sm.png"
                        alt="ship"
                        width={40}
                        height={40}
                        priority
                      />
                    </div>
                  ))}

                  {Array.from({ length: 4 - yourShips.length }, (_, i) => i).map((id) => (
                    <div
                      key={id}
                      className="relative flex-1 aspect-[1] bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
                    />
                  ))}
                </div>
              </div>

              <div className="flex-1 bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%]">
                <h2 className="text-center text-2xl py-1">Enemy roster</h2>

                <div className="flex items-center">
                  {enemyShips.map((ship) => (
                    <div
                      key={ship.shipId}
                      className="relative flex-1 aspect-[1] flex justify-center items-center bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
                    >
                      {ship.killed && <div className="w-full h-full absolute top-0 left-0 bg-red-600/50" />}
                      <Image
                        className="w-1/2"
                        src="/frontend/resource/ship-sm.png"
                        alt="ship"
                        width={40}
                        height={40}
                        priority
                      />
                    </div>
                  ))}

                  {Array.from({ length: 4 - enemyShips.length }, (_, i) => i).map((id) => (
                    <div
                      key={id}
                      className="relative flex-1 aspect-[1] bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="relative w-2/3 flex flex-col items-center bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%]">
            <Image
              className="absolute top-4 right-5 cursor-pointer"
              src="/frontend/icon/x-mark.png"
              alt="x-icon"
              width={36}
              height={36}
              priority
              onClick={handleCloseModal}
            />

            <h1 className="w-full bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] text-center text-4xl py-3">
              {combatResultFlag ? "Victory!" : "Defeated"}
            </h1>

            {combatResultFlag ? (
              // Victory
              <>
                <h2 className="w-full bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] text-center text-2xl py-2">
                  Rewards:
                </h2>

                <div className="w-full grid grid-cols-4">
                  {lootList.map((loot) => (
                    <div
                      key={loot.itemId}
                      className="relative w-full aspect-[1] flex justify-center items-center bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
                    >
                      <p className="absolute bottom-3 right-6 text-xl">{loot.quantity}</p>
                      <Image className="w-1/3" src={loot.iconUrl} alt="inventory" width={60} height={60} priority />
                    </div>
                  ))}

                  {[0, 1, 2, 3, 4].map((num) => (
                    <div
                      key={num}
                      className="w-full aspect-[1] bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
                    />
                  ))}
                </div>
              </>
            ) : (
              // Defeated
              <>
                <h2 className="w-full bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] text-center text-2xl py-2">
                  Your Roster:
                </h2>

                <div className="w-full flex items-center">
                  {yourShips.map((ship) => (
                    <div
                      key={ship.id_}
                      className="relative flex-1 aspect-[1] flex justify-center items-center bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
                    >
                      {ship.killed && <div className="w-full h-full absolute top-0 left-0 bg-red-600/50" />}
                      <Image
                        className="w-1/2"
                        src="/frontend/resource/ship-sm.png"
                        alt="ship"
                        width={60}
                        height={60}
                        priority
                      />
                    </div>
                  ))}

                  {Array.from({ length: 4 - yourShips.length }, (_, i) => i).map((id) => (
                    <div
                      key={id}
                      className="relative flex-1 aspect-[1] bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
                    />
                  ))}
                </div>

                <h2 className="w-full bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] text-center text-2xl py-2">
                  Enemy Roster:
                </h2>

                <div className="w-full flex items-center">
                  {enemyShips.map((ship) => (
                    <div
                      key={ship.shipId}
                      className="relative flex-1 aspect-[1] flex justify-center items-center bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
                    >
                      {ship.killed && <div className="w-full h-full absolute top-0 left-0 bg-red-600/50" />}
                      <Image
                        className="w-1/2"
                        src="/frontend/resource/ship-sm.png"
                        alt="ship"
                        width={40}
                        height={40}
                        priority
                      />
                    </div>
                  ))}

                  {Array.from({ length: 4 - enemyShips.length }, (_, i) => i).map((id) => (
                    <div
                      key={id}
                      className="relative flex-1 aspect-[1] bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
                    />
                  ))}
                </div>
              </>
            )}

            <div className="w-full flex items-center">
              {combatResultFlag && (
                <div
                  className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center text-2xl cursor-pointer py-3"
                  onClick={() => takeLootAction(1)}
                >
                  Take All
                </div>
              )}

              <div
                className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center text-2xl cursor-pointer py-3"
                onClick={() => takeLootAction(combatResultFlag ? 0 : 1)}
              >
                {combatResultFlag ? "Leave it" : "Clean Up"}
              </div>

              {!combatResultFlag && (
                <div
                  className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center text-2xl cursor-pointer py-3"
                  onClick={handleCloseModal}
                >
                  Cancel
                </div>
              )}
            </div>
          </div>

          <div className="w-1/3 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center text-3xl py-3">
            Points +{rewardPoints}
          </div>
        </>
      ) : (
        <div className="w-96 min-h-64 flex justify-center items-center bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%]">
          <AppLoading size={128} />
        </div>
      )}
    </div>
  );
}
