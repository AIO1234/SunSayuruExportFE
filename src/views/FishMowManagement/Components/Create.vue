<template>
  <FishMowForm
    ref="form"
    @saved="$emit('create', $event)"
    @close="$emit('close')"
    @saving="$emit('saving', $event)"
  />
</template>

<script>
import FishMowForm from "./Edit.vue";

export default {
  name: "FishMowCreate",
  components: { FishMowForm },
  methods: {
    resetNumberOfPieces() {
      this.$refs.form.resetNumberOfPieces();
    },
  },
};
</script>
