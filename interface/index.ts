export interface IIsland {
  occupiedBy: string;
  coordinates: { x: number; y: number };
  resources: any[];
}

export interface IRoster {
  id_: string;
  owner: string;
  coordinatesUpdatedAt: string;
  updatedCoordinates: { x: number; y: number };
  targetCoordinates: { fields: { x: number; y: number }; type: string } | null;
  durationLeft: string;
  shipIds: string[];
  shipsId: string;
  shipsCount: number;
  energyVault: number;
  environmentOwned: boolean;
  speed: number;
  status: number;
  sequenceNumber: number;
}

export interface ISailCost {
  durationLeft: number;
  energyCost: number;
}
