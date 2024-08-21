export interface IIsland {
  id_: string;
  occupiedBy: string;
  coordinates: { x: number; y: number };
  resources: any[];
}

export interface IRoster {
  id_: string;
  owner: string;
  setSailAt: string;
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

export interface IShip {
  id_: string;
  attack: any;
  defense: any;
  speed: any;
  hp: any;
  inventory: any;
}

export interface ICollidedShip {
  shipId: string;
  killed: boolean;
  copper?: number;
  tree?: number;
  cotton?: number;
}
