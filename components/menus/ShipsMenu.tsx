"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import {
  DragDropContext,
  Draggable,
  DropResult,
  Droppable,
} from "@hello-pangea/dnd";

import { EventBus } from "@/game/EventBus";
import { GameEventType } from "@/game/constant";

import TransferShipForm from "@/components/form/TransferShipForm";
import SailingForm from "@/components/form/SailingForm";

import { suiShipInfo } from "@/actions/ship.action";
import { calculateSailDurationAndCost } from "@/actions/coin.action";

import { useGlobalContext } from "@/context/GlobalContext";
import { truncateString } from "@/utils/tools";

//Constants
const shipTags = [
  { id: 0, title: "All" },
  { id: 1, title: "Roster1" },
  { id: 2, title: "Roster2" },
  { id: 3, title: "Roster3" },
  { id: 4, title: "Roster4" },
  { id: 5, title: "Unassigned" },
];

const shipInventories = [
  { id: 1, iconUrl: "/frontend/resource/boat-sm.png", name: "SHIP ONE" },
  { id: 2, iconUrl: "/frontend/resource/boat-md.png", name: "SHIP TWO" },
  { id: 3, iconUrl: "/frontend/resource/boat-lg.png", name: "SHIP THREE" },
];

export default function ShipsMenu({
  closeShipsMenu,
}: {
  closeShipsMenu: () => void;
}) {
  // Rosters to display
  const [allRoster, setAllRoster] = useState<any[]>([]);
  const [roster1, setRoster1] = useState<any[]>([]);
  const [roster2, setRoster2] = useState<any[]>([]);
  const [roster3, setRoster3] = useState<any[]>([]);
  const [roster4, setRoster4] = useState<any[]>([]);
  const [unassignedRoster, setUnassignedRoster] = useState<any[]>([]);
  const [currentTag, setCurrentTag] = useState<number>(0); // 0, 1, 2, 3, 4, 5

  // Data for sailing
  const [sailDestinationX, setSailDestinationX] = useState<number>(0);
  const [sailDestinationY, setSailDestinationY] = useState<number>(0);
  const [sailEnergyCost, setSailEnergyCost] = useState<number>(0);
  const [sailDuration, setSailDuration] = useState<number>(0);

  // Modal/Popup flag
  const [sailMenuFlag, setSailMenuFlag] = useState<boolean>(false);
  const [shipInventoryFlag, setShipInventoryFlag] = useState<boolean>(false);
  const [isSailing, setIsSailing] = useState<boolean>(false);

  const { playerRosters } = useGlobalContext();

  function decideRosterToRender() {
    if (currentTag === 0) return allRoster;
    else if (currentTag === 1) return roster1;
    else if (currentTag === 2) return roster2;
    else if (currentTag === 3) return roster3;
    else if (currentTag === 4) return roster4;
    else if (currentTag === 5) return unassignedRoster;
    return [];
  }

  function startToSail() {
    EventBus.emit(GameEventType.StartSailing);
    toast("Right click to select your destination!");
    setIsSailing(true);
    closeShipsMenu();
  }

  const handleOnDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const newOrder = decideRosterToRender();
    const [reorderedItem] = newOrder.splice(result.source.index, 1);
    newOrder.splice(result.destination.index, 0, reorderedItem);
    //Todo: call the chain to rearrange the ship roaster and refetch the order
    console.log(newOrder);
  };

  useEffect(() => {
    EventBus.on(GameEventType.CallToConfirmSailing, async (data: any) => {
      const { durationLeft, energyCost } = await calculateSailDurationAndCost({
        originX: playerRosters[currentTag].updatedCoordinates.x,
        originY: playerRosters[currentTag].updatedCoordinates.y,
        destinationX: data.x,
        destinationY: data.y,
        rosterSpeed: playerRosters[currentTag].speed,
        shipsCount: playerRosters[currentTag].shipsSize,
      });

      setSailDestinationX(data.x);
      setSailDestinationY(data.y);
      setSailDuration(durationLeft);
      setSailEnergyCost(energyCost);

      // Sailing transaction is from SailingForm
      setSailMenuFlag(true);

      console.log(data);
    });

    return () => {
      EventBus.removeListener(GameEventType.CallToConfirmSailing);
    };
  }, []);

  // Use context to render different rosters in real-time
  useEffect(() => {
    async function initRosters() {
      const allShips = [];

      for (let i = 0; i < playerRosters.length; i++) {
        const ships = [];

        for (let j = 0; j < playerRosters[i].shipIds.length; j++) {
          const shipInfo = await suiShipInfo({
            shipId: playerRosters[i].shipIds[j],
          });

          ships.push({
            iconUrl: "/frontend/resource/boat-sm.png",
            name: "Test Ship",
            ...shipInfo,
          });
          allShips.push({
            iconUrl: "/frontend/resource/boat-sm.png",
            name: "Test Ship",
            ...shipInfo,
          });
        }

        if (i === 0) setUnassignedRoster(ships);
        else if (i === 1) setRoster1(ships);
        else if (i === 2) setRoster2(ships);
        else if (i === 3) setRoster3(ships);
        else if (i === 4) setRoster4(ships);
      }

      setAllRoster(allShips);
    }

    initRosters();
  }, [playerRosters]);

  return (
    <>
      {!isSailing ? (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2/3 flex justify-center items-center z-40">
          {/* Rosters menu / Ships inventory menu */}
          {!shipInventoryFlag ? (
            <div className="w-full relative flex flex-col bg-paper-row bg-center bg-no-repeat bg-[length:100%_100%] p-12 gap-4">
              <Image
                className="absolute top-4 right-4 cursor-pointer"
                src="/frontend/icon/x-mark.png"
                alt="x-icon"
                width={36}
                height={36}
                priority
                onClick={closeShipsMenu}
              />

              {/* Tags */}
              <div className="w-full flex justify-between items-center">
                {shipTags.map((data) => (
                  <div
                    key={data.id}
                    className="flex justify-center items-center text-white text-xl cursor-pointer bg-frame-roster bg-center bg-no-repeat bg-[length:100%_100%] px-8 py-2"
                    onClick={() => setCurrentTag(data.id)}
                  >
                    {data.title}
                  </div>
                ))}
              </div>

              {/* Rosters */}
              <div className="min-h-96 max-h-[400px] flex flex-col items-center overflow-y-auto gap-4">
                <DragDropContext onDragEnd={handleOnDragEnd}>
                  <Droppable droppableId="ships" direction="vertical">
                    {(provided) => (
                      <div {...provided.droppableProps} ref={provided.innerRef}>
                        {decideRosterToRender().map((ship, index) => (
                          <Draggable
                            key={ship.id}
                            draggableId={ship.id.toString()}
                            index={index}
                          >
                            {(provided) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className="w-full h-[140px] flex justify-between items-center bg-frame-ship bg-center bg-no-repeat bg-[length:100%_100%]"
                              >
                                <div className="relative w-1/6 h-full ml-3">
                                  <div className="absolute top-2 left-3 text-white text-2xl">
                                    {index + 1}
                                  </div>

                                  <Image
                                    className="w-1/2 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                                    src={ship.iconUrl}
                                    alt="boat-big"
                                    width={100}
                                    height={100}
                                    priority
                                  />
                                </div>

                                <Image
                                  className="h-full"
                                  src="/frontend/item/ship-line-col.png"
                                  alt="boat-big"
                                  width={5}
                                  height={100}
                                  priority
                                />

                                <div className="flex-1 flex justify-between items-center text-white px-6 py-1">
                                  <div className="flex flex-col justify-center items-start gap-1">
                                    <p className="text-xl line-clamp-1">
                                      Name: {ship.name}
                                    </p>
                                    <p>ID: {truncateString(ship.id)}</p>
                                    <p>HP: {ship.hp}</p>
                                  </div>

                                  <div className="min-w-96 flex justify-between items-center">
                                    {[
                                      {
                                        count: ship.attack,
                                        iconUrl: "/frontend/icon/attack.png",
                                      },
                                      {
                                        count: ship.defense,
                                        iconUrl: "/frontend/icon/defense.png",
                                      },
                                      {
                                        count: ship.speed,
                                        iconUrl: "/frontend/icon/speed.png",
                                      },
                                    ].map((attr, index) => (
                                      <div
                                        key={index}
                                        className="h-24 relative flex justify-center items-center"
                                      >
                                        <Image
                                          src={attr.iconUrl}
                                          alt="attr-icon"
                                          width={64}
                                          height={64}
                                          priority
                                        />
                                        <p className="absolute bottom-0 -right-2 text-3xl text-white">
                                          {attr.count}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                <Image
                                  className="h-full"
                                  src="/frontend/item/ship-line-col.png"
                                  alt="boat-big"
                                  width={5}
                                  height={100}
                                  priority
                                />

                                <div
                                  className="w-1/6 h-full relative flex flex-col justify-center items-center text-white text-2xl cursor-pointer mr-2"
                                  onClick={() => setShipInventoryFlag(true)}
                                >
                                  {[1, 2, 3, 4].includes(currentTag) && (
                                    <TransferShipForm
                                      fromRosterId={
                                        playerRosters[currentTag].id_
                                      }
                                      shipId={
                                        decideRosterToRender().length > 0
                                          ? decideRosterToRender()[0].id
                                          : []
                                      }
                                      toRosterId={playerRosters[0].id_}
                                      toPosition={0}
                                      actionFlag={false}
                                      fromRosterShipsCount={0}
                                    />
                                  )}

                                  <p>Transfer</p>
                                  <p>Inventory</p>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </DragDropContext>

                {[1, 2, 3, 4].includes(currentTag) && (
                  <TransferShipForm
                    fromRosterId={playerRosters[0].id_}
                    shipId={
                      unassignedRoster.length > 0 ? unassignedRoster[0].id : []
                    }
                    toRosterId={playerRosters[currentTag].id_}
                    toPosition={0}
                    actionFlag={true}
                    fromRosterShipsCount={decideRosterToRender().length}
                  />
                )}
              </div>

              {[1, 2, 3, 4].includes(currentTag) && (
                <div className="text-end">
                  <button
                    className="w-[144px] text-center text-white text-2xl cursor-pointer bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%] py-2"
                    type="button"
                    onClick={startToSail}
                  >
                    SAIL
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex justify-between items-center h-full w-[115%]">
              {shipInventories.map((inventory) => (
                <div
                  key={inventory.id}
                  className="flex flex-col items-center w-[26%] h-[80%] bg-[#343A40]"
                >
                  <div className="flex justify-evenly items-center w-full h-[15%]">
                    <div className="w-[120px] h-[120px] bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]">
                      <Image
                        className="w-full h-full scale-[60%]"
                        src={inventory.iconUrl}
                        alt="inventory-pic"
                        width={120}
                        height={120}
                        priority
                      />
                    </div>

                    <div className="flex justify-center items-center bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%] text-white text-center px-12 py-3">
                      {inventory.name}
                    </div>

                    {/* {[0, 1, 2, 3, 4, 5, 6, 7].map((num) => (
                    <div
                    key={num}
                    className="w-[180px] h-[56px] bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%] text-white text-center"
                    >
                    {inventory.name}
                    </div>
                  ))} */}
                  </div>

                  <div className="w-[85%] flex flex-col items-center bg-[#fffbe7] p-4 gap-4">
                    <div className="text-xl text-white text-center bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%] px-16 py-3">
                      SHIP INVENTORY
                    </div>

                    <div className="w-full grid grid-cols-3 gap-3">
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                        <div
                          key={num}
                          className="w-full aspect-[1] bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ))}

              <div
                className="w-[135px] h-[72px] absolute bottom-10 right-0 text-white flex justify-center items-center text-3xl cursor-pointer bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
                onClick={() => setShipInventoryFlag(false)}
              >
                back
              </div>
            </div>
          )}
        </div>
      ) : (
        <button
          onClick={() => {
            EventBus.emit(GameEventType.CancelSailing);
            setIsSailing(false);
          }}
          className="fixed top-2/3 left-2/3 py-2 px-5 text-xl font-medium bg-white tracking-wide"
        >
          Back
        </button>
      )}

      {/* Sailing menu */}
      {sailMenuFlag && (
        <SailingForm
          rosterId={playerRosters[currentTag].id_}
          destinationX={sailDestinationX}
          destinationY={sailDestinationY}
          energyCost={sailEnergyCost}
          duration={sailDuration}
          handleCloseModal={() => setSailMenuFlag(false)}
        />
      )}
    </>
  );
}
