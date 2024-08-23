"use server";

import { client } from "@/utils/sui.client";
import { INDEXER_BASE_URL, MAP } from "@/constant";
import axios from "axios";

export async function suixAllIslandsInfo() {
  const { data } = await axios.get(`${INDEXER_BASE_URL}/Maps/${MAP}/MapLocations`);

  // const map = await client.getObject({ id: MAP, options: { showContent: true } });

  // // @ts-ignore
  // const fieldId = map.data?.content.fields.locations.fields.id.id;

  // const { data: locationObjects } = await client.getDynamicFields({ parentId: fieldId });
  // console.log("island from indexer", (map.data?.content as any).fields.locations.fields.id.size, locationObjects.length);
  
  // const islandInfos: any[] = [];

  // for (let i = 0; i < locationObjects.length; i++) {
  //   const locationInfo = await client.getObject({
  //     id: locationObjects[i].objectId,
  //     options: { showContent: true },
  //   });

  //   // @ts-ignore
  //   const info = locationInfo.data?.content.fields.value.fields;

  //   const islandInfo = {
  //     id_: locationObjects[i].objectId,
  //     occupiedBy: info.occupied_by,
  //     coordinates: { x: info.coordinates.fields.x, y: info.coordinates.fields.y },
  //     resources: info.resources,
  //   };

  //   islandInfos.push(islandInfo);
  // }

  return data.map((island: any) => ({
    id_: `${island.coordinates.x}-${island.coordinates.y}`,
    occupiedBy: island?.occupiedBy || null,
    coordinates: island.coordinates,
    resources: island?.resources || [],
    }));
}
