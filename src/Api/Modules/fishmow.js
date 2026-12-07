import { api } from "../index";

export default {
  allFishMows(status) {
    return api.get('/fishmow', { params: { status } })
  },

  storeFishMow(payload) {
    return api.post("/fishmow", payload);
  },

  updateFishMow(id, payload) {
    return api.put(`/fishmow/${id}`, payload);
  },

  updateDryWeight(id, dryWeight) {
    return api.patch(`/fishmow/${id}/dry-weight`, { dry_weight: dryWeight });
  },
};
