"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Transaction } from "@mysten/sui/transactions";
import { useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import toast from "react-hot-toast";

import TxToast from "@/components/shared/TxToast";

import { suiCombatInfo } from "@/actions/combat.action";
import { suiShipInfo } from "@/actions/ship.action";
import { waitForReceipt } from "@/actions/system.action";

import { useGlobalContext } from "@/context/GlobalContext";
import { formatInventory } from "@/utils/tools";
import { EXPERIENCE_TABLE, MAIN_PACKAGE_ID } from "@/constant";

export default function CombatResultForm({
  combatId,
  handleCloseModal,
}: {
  combatId: string;
  handleCloseModal: () => void;
}) {
  const [initiatorPlayerId, setInitiatorPlayerId] = useState<string>("");
  const [responderPlayerId, setResponderPlayerId] = useState<string>("");
  const [initiatorRosterId, setInitiatorRosterId] = useState<string>("");
  const [responderRosterId, setResponderRosterId] = useState<string>("");
  const [yourShips, setYourShips] = useState<any[]>([]);
  const [enemyShips, setEnemyShips] = useState<any[]>([]);
  const [rewardPoints, setRewardPoints] = useState<number>(0);
  const [combatResultFlag, setCombatResultFlag] = useState<boolean>(false);

  const { mutateAsync: signAndExecuteTransactionAsync } = useSignAndExecuteTransaction();

  const { currentPlayerId, playerRosters, refetchPlayer } = useGlobalContext();

  // Init combat results
  useEffect(() => {
    async function initCombatResults() {
      const { initiator, responder, winner } = await suiCombatInfo({ combatId });

      console.log(initiator, responder, winner);

      setInitiatorPlayerId(initiator.owner);
      setResponderPlayerId(responder.owner);
      setInitiatorRosterId(initiator.id_);
      setResponderRosterId(responder.id_);

      if (
        (playerRosters.some((roster) => roster.id_ === initiator.id_) && winner === 1) ||
        (playerRosters.some((roster) => roster.id_ === responder.id_) && winner === 0)
      ) {
        setCombatResultFlag(true);
        initiator.environmentOwned || responder.environmentOwned ? setRewardPoints(15) : setRewardPoints(20);
      }

      const initiatorShips = await Promise.all(
        initiator.shipIds.map(async (shipId: any) => {
          const shipInfo = await suiShipInfo({ shipId });
          return {
            shipId: shipInfo.id_,
            killed: shipInfo.hp === 0 ? true : false,
          };
        })
      );
      const responderShips = await Promise.all(
        responder.shipIds.map(async (shipId: any) => {
          const shipInfo = await suiShipInfo({ shipId });
          const { copper, tree, cotton } = formatInventory(shipInfo.inventory);
          return {
            shipId: shipInfo.id_,
            killed: shipInfo.hp === 0 ? true : false,
            copper: { iconUrl: "/frontend/resource/copper.png", quantity: copper },
            tree: { iconUrl: "/frontend/resource/tree.png", quantity: tree },
            cotton: { iconUrl: "/frontend/resource/cotton.png", quantity: cotton },
          };
        })
      );

      if (playerRosters.some((roster) => roster.id_ === initiator.id_) && winner === 1) {
        setYourShips(initiatorShips);
        setEnemyShips(responderShips);
      } else if (playerRosters.some((roster) => roster.id_ === responder.id_) && winner === 0) {
        setYourShips(responderShips);
        setEnemyShips(initiatorShips);
      }
    }

    initCombatResults();
  }, [combatId]);

  // Choice 0 means cancel collect, 1 means collect
  async function collectCaptureAction(choice: 0 | 1) {
    if (!currentPlayerId) return toast.error("Please login first!");

    toast.loading("Collecting captures, it may take a while...");

    try {
      const tx = new Transaction();

      tx.moveCall({
        target: `${MAIN_PACKAGE_ID}::ship_battle_aggregate::take_loot`,
        arguments: [
          tx.object(combatId),
          tx.object(initiatorPlayerId),
          tx.object(responderPlayerId),
          tx.object(initiatorRosterId),
          tx.object(responderRosterId),
          tx.object(EXPERIENCE_TABLE),
          tx.object("0x6"),
          tx.pure.u8(choice),
        ],
      });

      const { digest } = await signAndExecuteTransactionAsync({ transaction: tx });
      toast.loading("The transaction is sent to the blockchain, checking the result...");

      const { status, error } = await waitForReceipt({ digest });

      if (status === "success") {
        await refetchPlayer();
        toast.custom(<TxToast title="Captures collected successfully!" digest={digest} />);
      } else toast.error(`Failed to collect captures: ${error}!`);
    } catch (error: any) {
      toast.error(`Failed to collect captures: ${error.message}!`);
    }

    handleCloseModal();
  }

  return (
    <div className="w-1/2 fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center text-white gap-4">
      {combatResultFlag && (
        <div className="w-full flex items-center gap-6">
          <div className="flex-1 bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%]">
            <h2 className="text-center text-2xl py-1">Your roster</h2>

            <div className="flex items-center">
              {yourShips.map((ship) => (
                <div
                  key={ship.shipId}
                  className="flex-1 aspect-[1] flex justify-center items-center bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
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
            </div>
          </div>

          <div className="flex-1 bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%]">
            <h2 className="text-center text-2xl py-1">Enemy roster</h2>

            <div className="flex items-center">
              {enemyShips.map((ship) => (
                <div
                  key={ship}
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
            </div>
          </div>
        </div>
      )}

      <div className="w-[70%] flex flex-col items-center bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%]">
        <h1 className="w-full bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] text-center text-4xl py-3">
          {combatResultFlag ? "Victory!" : "Defeat"}
        </h1>

        {combatResultFlag ? (
          // Victory
          <>
            <h2 className="w-full bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] text-center text-2xl py-2">
              Rewards:
            </h2>

            <div className="w-full grid grid-cols-4">
              {enemyShips.map((ship) => (
                <div
                  key={ship.shipId}
                  className="relative w-full aspect-[1] flex justify-center items-center bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
                >
                  <p className="absolute bottom-2 right-4 text-2xl">{ship.quantity}</p>
                  <Image className="w-1/2" src={ship.iconUrl} alt="ship" width={60} height={60} priority />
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
            </div>

            <h2 className="w-full bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] text-center text-2xl py-2">
              Enemy Roster:
            </h2>

            <div className="w-full flex items-center">
              {enemyShips.map((ship) => (
                <div
                  key={ship.id_}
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
            </div>
          </>
        )}

        <div className="w-full flex items-center">
          <div
            className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center text-2xl cursor-pointer py-3"
            onClick={() => collectCaptureAction(1)}
          >
            Take All
          </div>

          <div
            className="flex-1 bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] text-center text-2xl cursor-pointer py-3"
            onClick={() => collectCaptureAction(0)}
          >
            Cancel
          </div>
        </div>
      </div>

      <div className="w-1/2 bg-frame-prod bg-center bg-no-repeat bg-[length:100%_100%] text-center text-3xl py-2">
        Points +{rewardPoints}
      </div>
    </div>
  );
}
