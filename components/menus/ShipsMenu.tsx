"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
import SortRosterForm from "@/components/form/SortRosterForm";
import SailingForm from "@/components/form/SailingForm";

import { suiShipInfo } from "@/actions/ship.action";

import { useGlobalContext } from "@/context/GlobalContext";
import { truncateString } from "@/utils/tools";
import { formatResource } from "@/utils/resources";
import { productImgs } from "@/constant/mappings";

//Constants
const shipTags = [
  { id: 0, title: "All" },
  { id: 1, title: "Roster1" },
  { id: 2, title: "Roster2" },
  { id: 3, title: "Roster3" },
  { id: 4, title: "Roster4" },
  { id: 5, title: "Unassigned" },
];

//interface
interface IShip {
  id: string;
  attack: any;
  defense: any;
  speed: any;
  hp: any;
  inventory: any;
  iconUrl: string;
  name: string;
}

interface IIsland {
    occupiedBy: string,
    coordinates: { x: number, y: number },
    resources: any[]
}

interface IInventory {item_name: string, quantity: number, id: string}

export default function ShipsMenu({
  closeShipsMenu,
  ownedIsland,
}: {
  closeShipsMenu: () => void;
  ownedIsland: IIsland[];
}) {

  // Rosters to display
  const [allRoster, setAllRoster] = useState<IShip[]>([]);
  const [roster1, setRoster1] = useState<IShip[]>([]);
  const [roster2, setRoster2] = useState<IShip[]>([]);
  const [roster3, setRoster3] = useState<IShip[]>([]);
  const [roster4, setRoster4] = useState<IShip[]>([]);
  const [unassignedRoster, setUnassignedRoster] = useState<IShip[]>([]);
  const [currentTag, setCurrentTag] = useState<number>(0); // 0, 1, 2, 3, 4, 5

  const [shipIdsOrder, setShipIdsOrder] = useState<string[]>([]);

  const [shipInventoryFlag, setShipInventoryFlag] = useState<boolean>(false);
  const [isSailing, setIsSailing] = useState<boolean>(false);

  const { playerRosters } = useGlobalContext();

  const decideRosterToRender = useCallback(() => {
    if (currentTag === 0) return allRoster;
    else if (currentTag === 1) return roster1;
    else if (currentTag === 2) return roster2;
    else if (currentTag === 3) return roster3;
    else if (currentTag === 4) return roster4;
    else if (currentTag === 5) return unassignedRoster;
    return [];
  }, [allRoster, currentTag, roster1, roster2, roster3, roster4, unassignedRoster])

  const handleOnDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const newOrder = decideRosterToRender();
    const [reorderedItem] = newOrder.splice(result.source.index, 1);
    newOrder.splice(result.destination.index, 0, reorderedItem);

    const shipIds = newOrder.map((ship) => ship.id);
    setShipIdsOrder(shipIds);
  };

  const handleTransferInventoryDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    console.log(result.source.index, result.destination.index);
  };

  function startToSail() {
    EventBus.emit(GameEventType.StartSailing);
    setIsSailing(true);
    toast("Right click to select your destination!");
  }

  function endSail(closeShipsMenuFlag: boolean) {
    EventBus.emit(GameEventType.CancelSailing);
    setIsSailing(false);
    if (closeShipsMenuFlag) closeShipsMenu();
  }

  const inventoryItems = useMemo(() => {
    let resources: IInventory[] = []
    if (decideRosterToRender().length > 0) 
      resources = resources.concat(decideRosterToRender().map((ship) => 
        Object.entries(formatResource(ship.inventory))
          .filter(([_, value]) => value)
          .map(([item_name, quantity]) => ({item_name, quantity, id: ship.id}))
      ).flat());
    if(ownedIsland.length > 0)
      resources = resources.concat(Object.entries(formatResource(ownedIsland[0].resources))
          .filter(([_, value]) => value)
          .map(([item_name, quantity]) => ({item_name, quantity, id: ownedIsland[0].occupiedBy})))    
        
      return resources.map((value, index) => ({...value, index: index}))
  }, [decideRosterToRender, ownedIsland]);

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
            name: `R-${i}, SHIP-${j}`,
            ...shipInfo,
          });
          allShips.push({
            iconUrl: "/frontend/resource/boat-sm.png",
            name: `R-${i}, SHIP-${j}`,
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
        <div className="fixed flex justify-center items-center w-full h-full">
          <div className="w-2/3 z-40">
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
                <div className="w-full min-h-96 max-h-[400px] flex flex-col overflow-y-auto gap-4 scrollbar pr-2">
                  <DragDropContext onDragEnd={handleOnDragEnd}>
                    <Droppable droppableId="ships" direction="vertical">
                      {(provided) => (
                        <div
                          {...provided.droppableProps}
                          ref={provided.innerRef}
                        >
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
                                    {playerRosters.length > 0 &&
                                      [1, 2, 3, 4].includes(currentTag) && (
                                        <TransferShipForm
                                          fromRosterId={
                                            playerRosters[currentTag].id_
                                          }
                                          shipId={
                                            decideRosterToRender().length > 0
                                              ? decideRosterToRender()[0].id
                                              : ''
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

                  {playerRosters.length > 0 &&
                    [1, 2, 3, 4].includes(currentTag) && (
                      <TransferShipForm
                        fromRosterId={playerRosters[0].id_}
                        shipId={
                          unassignedRoster.length > 0
                            ? unassignedRoster[0].id
                            : ''
                        }
                        toRosterId={playerRosters[currentTag].id_}
                        toPosition={0}
                        actionFlag={true}
                        fromRosterShipsCount={decideRosterToRender().length}
                      />
                    )}
                </div>

                {decideRosterToRender().length > 0 &&
                  playerRosters.length > 0 &&
                  [1, 2, 3, 4].includes(currentTag) && (
                    <div className="flex justify-end items-center gap-2">
                      <SortRosterForm
                        rosterId={playerRosters[currentTag].id_}
                        newRosterShipIds={shipIdsOrder}
                      />

                      <button
                        className="w-[144px] text-center text-white text-2xl cursor-pointer bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] py-2"
                        type="button"
                        onClick={startToSail}
                      >
                        SAIL
                      </button>
                    </div>
                  )}
              </div>
            ) : (
              <div>
                <DragDropContext onDragEnd={handleTransferInventoryDragEnd}>
                  <Droppable
                    droppableId="inventory-items"
                    direction="horizontal"
                  >
                    {(provided) => (
                      <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        className="flex justify-around items-center h-full w-[115%]"
                      >
                        {decideRosterToRender().map((ship, i) => (
                          <div
                            key={ship.id}
                            className="flex flex-col items-center gap-10 p-5 w-[26%] h-[80dvh] bg-[#343A40]"
                          >
                            <div className="flex justify-evenly items-center w-full h-[15%]">
                              <div className="w-[120px] h-[120px] bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]">
                                <Image
                                  className="w-full h-full scale-[60%]"
                                  src={ship.iconUrl}
                                  alt="ship-pic"
                                  width={120}
                                  height={120}
                                  priority
                                />
                              </div>

                              <div className="flex justify-center items-center bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%] text-white text-center px-12 py-3">
                                {ship.name}
                              </div>
                            </div>

                            <div className="w-[95%] flex flex-col items-center bg-[#fffbe7] p-4 gap-4">
                              <div className="text-xl text-white text-center bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%] px-16 py-3">
                                SHIP INVENTORY
                              </div>

                              <div className="w-full grid grid-cols-3 gap-3">
                                {inventoryItems.filter((item) => item.id === ship.id).map((item) => (
                                    <Draggable
                                      key={`${ship.name}-inventory-${item.index}`}
                                      draggableId={`${ship.name}-inventory-${item.index}`}
                                      index={item.index}
                                    >
                                      {(provided) => (
                                        <div
                                          ref={provided.innerRef}
                                          {...provided.draggableProps}
                                          {...provided.dragHandleProps}
                                          className="w-full aspect-[1] bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
                                        >
                                          <Image
                                            className="w-full h-full scale-[60%]"
                                            src={productImgs[item.item_name]}
                                            alt="island-resources-pic"
                                            width={40}
                                            height={40}
                                            priority
                                          />
                                        </div>
                                      )}
                                    </Draggable>
                                  )
                                )}
                              </div>
                            </div>
                          </div>
                        ))}

                        {/* decide if the ship is nearby to show the transfer inventory */}
                        {ownedIsland.length > 0 && (
                          <div
                            key={ownedIsland[0].occupiedBy}
                            className="flex flex-col items-center gap-10 p-5 w-[26%] h-[80dvh] bg-[#343A40]"
                          >
                            <div className="flex justify-evenly items-center w-full h-[15%]">
                              <div className="w-[120px] h-[120px] bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]">
                                <Image
                                  className="w-full h-full scale-[60%]"
                                  src="/frontend/resource/island.png"
                                  alt="island-pic"
                                  width={120}
                                  height={120}
                                  priority
                                />
                              </div>

                              <div className="flex justify-center items-center bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%] text-white text-center px-12 py-3">
                                SHIP - {ownedIsland[0].coordinates.x},{" "}
                                {ownedIsland[0].coordinates.x}
                              </div>
                            </div>

                            <div className="w-[95%] flex flex-col items-center bg-[#fffbe7] p-4 gap-4">
                              <div className="text-xl text-white text-center bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%] px-16 py-3">
                                ISLAND INVENTORY
                              </div>

                              <div className="w-full grid grid-cols-3 gap-3">
                                {inventoryItems.filter((item) => item.id === ownedIsland[0].occupiedBy).map((item) => (
                                  <Draggable
                                    key={`island-${item.index}`}
                                    draggableId={`island-${item.index}`}
                                    index={item.index}
                                  >
                                    {(provided) => (
                                      <div
                                        ref={provided.innerRef}
                                        {...provided.draggableProps}
                                        {...provided.dragHandleProps}
                                        className="w-full aspect-[1] bg-frame-normal bg-center bg-no-repeat bg-[length:100%_100%]"
                                      >
                                        <Image
                                          className="w-full h-full scale-[60%]"
                                          src={productImgs[item.item_name]}
                                          alt="island-resources-pic"
                                          width={40}
                                          height={40}
                                          priority
                                        />
                                      </div>
                                    )}
                                  </Draggable>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </DragDropContext>
                <div
                  className="w-[135px] h-[72px] absolute bottom-10 right-0 text-white flex justify-center items-center text-3xl cursor-pointer bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%]"
                  onClick={() => setShipInventoryFlag(false)}
                >
                  Back
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <button
          onClick={() => {
            endSail(false);
            toast.error("Sailing canceled!");
          }}
          className="fixed top-3/4 left-1/2 -translate-x-1/2 text-white text-2xl font-medium bg-frame-btn bg-center bg-no-repeat bg-[length:100%_100%] px-6 py-2"
        >
          Back to Rosters
        </button>
      )}

      {/* Sailing confirmation menu */}
      {playerRosters.length > 0 && (
        <SailingForm roster={playerRosters[currentTag]} endSail={endSail} />
      )}
    </>
  );
}
