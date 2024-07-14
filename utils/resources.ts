export const formatResource = (resources: any[]) => {
  const result = {
    ore: 0,
    wood: 0,
    seed: 0,
  };  
  resources.forEach((inv) => {
    if (inv.fields.item_id === 2000000003) result.ore = inv.fields.quantity;
    else if (inv.fields.item_id === 2000000001)
      result.wood = inv.fields.quantity;
    else if (inv.fields.item_id === 2) result.seed = inv.fields.quantity;
  });
  return result;
};
