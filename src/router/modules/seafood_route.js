export default [
    {
      path: "/seafoods",
      name: "seafoods",
      component: () => import("@/views/MasterData/SeafoodManagement/index.vue"),
      meta: {
        authReuire: true,
        role: ["Super Admin", "Admin"],
        pageTitle: "Manage Seafoods",
        breadcrumb: [
          {
            text: "Seafoods",
            active: true,
          },
        ],
      },
  },
    {
      path: "/fishmow",
      name: "fishmow",
      component: () => import("@/views/FishMowManagement/index.vue"),
      meta: {
        authReuire: true,
        role: ["Super Admin", "Admin", "Staff"],
        pageTitle: "Manage Raw Fish Mow",
        breadcrumb: [
          {
            text: "Fish Mow",
            active: true,
          },
        ],
      },
    },
{
      path: "/dryfishmow",
      name: "dryfishmow",
      component: () => import("@/views/FishMowManagement/dryfishmow.vue"),
      meta: {
        authReuire: true,
        role: ["Super Admin", "Admin"],
        pageTitle: "Manage Dry Fish Mow",
        breadcrumb: [
          {
            text: "Dry Fish Mow",
            active: true,
          },
        ],
      },
    },
    {
      path: "/supplierfishmowinvoice",
      name: "supplierfishmowinvoice",
      component: () => import("@/views/FishMowManagement/supplierfishmowinvoice.vue"),
      meta: {
        authReuire: true,
        role: ["Super Admin", "Admin"],
        pageTitle: "Manage Supplier Fish Mow Invoice",
        breadcrumb: [
          {
            text: "Supplier Fish Mow Invoice",
            active: true,
          },
        ],
      },
    },

    
  ];
  
