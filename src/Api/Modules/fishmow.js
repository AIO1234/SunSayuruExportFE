import { api } from "../index";

export default {
  allFishMows(status) {
    return api.get('/fishmow', { params: { status } })
  },

  orderProducts(orderId) {
    return api.get('/fishmow', { params: { fish_mows_order_id: orderId } })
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

 
  allSupplierInvoice(status) {
    return api.get('/allsupplierinvoice', {
      params: { status },
    })
  },

  orderProducts(orderId) {
    return api.get('/allsupplierinvoice', {
      params: { fish_mows_order_id: orderId },
    })
  },
};
